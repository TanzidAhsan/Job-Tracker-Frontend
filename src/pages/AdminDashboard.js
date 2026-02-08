import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { adminAPI } from '../api/auth.api';
import StatCard from '../components/StatCard';
import '../styles/dashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [providers, setProviders] = useState([]);
  const [providerDocsMap, setProviderDocsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, []);



  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, providersRes] = await Promise.all([
        adminAPI.getPlatformStats(),
        adminAPI.getAllUsers({ limit: 100 }),
        adminAPI.getAllProviders({ limit: 100 }),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.users);
      setProviders(providersRes.data.providers);
      
      // Calculate analytics from fetched data
      const analyticsData = {
        userGrowth: usersRes.data.users.length,
        providerGrowth: providersRes.data.providers.length,
        activeProviders: providersRes.data.providers.filter(p => p.verificationStatus === 'verified').length,
        pendingVerification: providersRes.data.providers.filter(p => p.verificationStatus === 'pending').length,
        rejectedProviders: providersRes.data.providers.filter(p => p.verificationStatus === 'rejected').length,
        activeUsers: usersRes.data.users.filter(u => u.isActive).length,
        inactiveUsers: usersRes.data.users.filter(u => !u.isActive).length,
      };
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      await adminAPI.toggleUserStatus(userId);
      fetchData();
    } catch (error) {
      console.error('Error toggling user status:', error);
    }
  };

  // New: accept optional reason for status changes
  const handleVerifyProvider = async (providerId, status, reason = null) => {
    try {
      await adminAPI.verifyProvider(providerId, { status, reason });
      addNotification(`Provider ${status === 'verified' ? 'verified' : status === 'rejected' ? 'rejected' : 'updated'} successfully`, 'success');
      fetchData();
    } catch (error) {
      console.error('Error verifying provider:', error);
      addNotification(error.response?.data?.message || 'Failed to update provider status', 'error');
    }
  };

  const handleFetchProviderDocs = async (providerId) => {
    try {
      console.log('Fetching provider docs:', providerId);
      const res = await adminAPI.getProviderById(providerId);
      const docs = res.data.provider?.companyDocs || [];
      console.log('Fetched docs:', docs);
      setProviderDocsMap((m) => ({ ...m, [providerId]: docs }));
      if (docs.length === 0) {
        addNotification('⚠️ No verification documents found for this provider', 'warning');
      } else {
        addNotification(`Loaded ${docs.length} document(s)`, 'success');
      }
    } catch (err) {
      console.error('Error fetching provider docs:', err);
      addNotification(err.response?.data?.message || 'Failed to fetch provider documents', 'error');
    }
  };

  // Modal state for reason input when rejecting/reverting
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [reasonText, setReasonText] = useState('');
  const [reasonTarget, setReasonTarget] = useState({ providerId: null, status: null });

  const openReasonModal = (providerId, status) => {
    setReasonTarget({ providerId, status });
    setReasonText('');
    setShowReasonModal(true);
  };

  const closeReasonModal = () => {
    setShowReasonModal(false);
    setReasonTarget({ providerId: null, status: null });
    setReasonText('');
  };

  const submitReason = async () => {
    const { providerId, status } = reasonTarget;
    await handleVerifyProvider(providerId, status, reasonText || null);
    closeReasonModal();
  };

  const handleDownloadDoc = async (providerId, docId, filename) => {
    try {
      console.log('handleDownloadDoc called:', { providerId, docId, filename });
      const res = await adminAPI.downloadProviderDoc(providerId, docId);
      console.log('Response received:', res);
      // res.data is already a Blob when responseType is 'blob'
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'document.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      addNotification('Document downloaded successfully', 'success');
    } catch (err) {
      console.error('Error downloading doc:', err);
      addNotification(err.response?.data?.message || 'Failed to download document', 'error');
    }
  };



  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <div className="admin-header">
          <h1>🎛️ Admin Control Center</h1>
          <p className="subtitle">Platform Analytics & Management</p>
        </div>

        {/* Reason modal (render globally so it's available from any tab) */}
        {showReasonModal && (
          <div className="reason-modal-overlay">
            <div className="reason-modal">
              <h3>Provide a reason</h3>
              <p className="muted">Please explain why you are marking this provider as <strong>{reasonTarget.status}</strong>.</p>
              <textarea
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                placeholder="Enter reason (required)"
                rows={6}
              />
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 12 }}>
                <button className="action-btn" onClick={closeReasonModal}>Cancel</button>
                <button className="verify-btn" onClick={submitReason} disabled={!reasonText.trim()}>Send</button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="admin-tabs">
          <button 
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 Overview
          </button>
          <button 
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            👥 Users ({users.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'providers' ? 'active' : ''}`}
            onClick={() => setActiveTab('providers')}
          >
            🏢 Providers ({providers.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            📈 Analytics
          </button>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="tab-content">
            <h2>Platform Overview</h2>
            <div className="stats-grid">
              <StatCard
                title="Total Users"
                value={stats?.totalUsers || 0}
                color="#3498db"
                icon="👥"
              />
              <StatCard
                title="Active Users"
                value={analytics?.activeUsers || 0}
                color="#2ecc71"
                icon="✅"
              />
              <StatCard
                title="Inactive Users"
                value={analytics?.inactiveUsers || 0}
                color="#e74c3c"
                icon="⏸️"
              />
              <StatCard
                title="Total Providers"
                value={stats?.totalProviders || 0}
                color="#27ae60"
                icon="🏢"
              />
              <StatCard
                title="Verified Providers"
                value={analytics?.activeProviders || 0}
                color="#16a085"
                icon="✔️"
              />
              <StatCard
                title="Pending Verification"
                value={analytics?.pendingVerification || 0}
                color="#f39c12"
                icon="⏳"
              />
              <StatCard
                title="Total Jobs"
                value={stats?.totalJobs || 0}
                color="#9b59b6"
                icon="💼"
              />
              <StatCard
                title="Total Applications"
                value={stats?.totalApplications || 0}
                color="#e67e22"
                icon="📝"
              />
              <StatCard
                title="Job Offers Sent"
                value={stats?.totalOffers || 0}
                color="#1abc9c"
                icon="🎁"
              />
            </div>

            {/* Quick Actions */}
            <div className="quick-actions" style={{ marginTop: '2rem' }}>
              <h3>⚡ Quick Actions</h3>
              <div className="actions-grid">
                <button className="action-btn" onClick={() => setActiveTab('users')}>
                  🔍 Review Users
                </button>
                <button className="action-btn" onClick={() => setActiveTab('providers')}>
                  ✅ Verify Providers
                </button>
                <button className="action-btn" onClick={() => setActiveTab('analytics')}>
                  📊 View Analytics
                </button>
                <button className="action-btn" onClick={fetchData}>
                  🔄 Refresh Data
                </button>
              </div>
              
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="tab-content">
            <div className="section-header">
              <h2>👥 Users Management</h2>
              <span className="badge">{users.length} Total</span>
            </div>
            <div className="card-list users-list">
              {users.map((u) => (
                <div className="card-item user-card" key={u._id}>
                  <div className="card-main">
                    <h4>{u.name}</h4>
                    <p className="muted">{u.email}</p>
                    <p className="muted">
                      <span className="role-badge">{u.role.toUpperCase()}</span>
                      <span className={`status-badge ${u.isActive ? 'active' : 'inactive'}`}>
                        {u.isActive ? '🟢 Active' : '🔴 Inactive'}
                      </span>
                    </p>
                  </div>
                  <div className="card-actions">
                    <button
                      onClick={() => handleToggleUserStatus(u._id)}
                      className={u.isActive ? 'deactivate-btn' : 'activate-btn'}
                    >
                      {u.isActive ? '🔒 Deactivate' : '🔓 Activate'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROVIDERS TAB */}
        {activeTab === 'providers' && (
          <div className="tab-content">
            <div className="section-header">
              <h2>🏢 Providers Verification</h2>
              <span className="badge">{providers.length} Total</span>
            </div>
            <div className="card-list providers-list">
              {providers.map((p) => (
                <div className="card-item provider-card" key={p._id}>
                  <div className="card-main">
                    <h4>{p.companyName}</h4>
                    <p className="muted">Owner: {p.userId?.email || 'N/A'}</p>
                    <p className="muted">{p.companyEmail || 'N/A'} • {p.location || 'N/A'}</p>
                    <p>
                      <span className={`status-badge ${p.verificationStatus}`}>
                        {p.verificationStatus === 'verified' && '✅ Verified'}
                        {p.verificationStatus === 'pending' && '⏳ Pending'}
                        {p.verificationStatus === 'rejected' && '❌ Rejected'}
                      </span>
                    </p>
                  </div>
                  <div className="card-actions">
                    {p.verificationStatus === 'pending' && (
                      <>
                        <button onClick={() => handleVerifyProvider(p._id, 'verified')} className="verify-btn">✅ Verify</button>
                        <button onClick={() => openReasonModal(p._id, 'rejected')} className="reject-btn">❌ Reject</button>
                      </>
                    )}
                    {p.verificationStatus === 'verified' && (
                      <>
                        <span className="status-text">✅ Verified</span>
                        <button onClick={() => openReasonModal(p._id, 'pending')} className="revert-btn">↩️ Revert</button>
                      </>
                    )}
                    {p.verificationStatus === 'rejected' && (
                      <>
                        <span className="status-text">❌ Rejected</span>
                        <button onClick={() => openReasonModal(p._id, 'pending')} className="reconsider-btn">♻️ Reconsider</button>
                      </>
                    )}
                    <button onClick={() => handleFetchProviderDocs(p._id)} className="view-docs-btn">📄 Docs</button>
                  </div>
                  {providerDocsMap[p._id] && providerDocsMap[p._id].length > 0 && (
                    <div className="provider-docs-row" style={{ marginTop: 12 }}>
                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        {providerDocsMap[p._id].map((d) => (
                          <div key={d._id} style={{ border: '1px solid #eee', padding: '8px 12px', borderRadius: 6 }}>
                            <div style={{ fontWeight: 600 }}>{d.filename || 'document.pdf'}</div>
                            <div style={{ fontSize: 12, color: '#666' }}>{d.contentType || 'application/pdf'}</div>
                            <div style={{ marginTop: 6 }}>
                              <button onClick={() => handleDownloadDoc(p._id, d._id, d.filename)} className="download-doc-btn">Download</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="tab-content">
            <h2>📈 Platform Analytics</h2>
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>User Distribution</h3>
                <div className="stat-row">
                  <span>Total Users</span>
                  <span className="stat-value">{stats?.totalUsers || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Active</span>
                  <span className="stat-value" style={{ color: '#2ecc71' }}>{analytics?.activeUsers || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Inactive</span>
                  <span className="stat-value" style={{ color: '#e74c3c' }}>{analytics?.inactiveUsers || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Activation Rate</span>
                  <span className="stat-value">
                    {stats?.totalUsers ? Math.round((analytics?.activeUsers / stats.totalUsers) * 100) : 0}%
                  </span>
                </div>
              </div>

              <div className="analytics-card">
                <h3>Provider Analytics</h3>
                <div className="stat-row">
                  <span>Total Providers</span>
                  <span className="stat-value">{stats?.totalProviders || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Verified</span>
                  <span className="stat-value" style={{ color: '#16a085' }}>{analytics?.activeProviders || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Pending</span>
                  <span className="stat-value" style={{ color: '#f39c12' }}>{analytics?.pendingVerification || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Verification Rate</span>
                  <span className="stat-value">
                    {stats?.totalProviders ? Math.round((analytics?.activeProviders / stats.totalProviders) * 100) : 0}%
                  </span>
                </div>
              </div>

              <div className="analytics-card">
                <h3>Job Market Analytics</h3>
                <div className="stat-row">
                  <span>Total Jobs Posted</span>
                  <span className="stat-value">{stats?.totalJobs || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Total Applications</span>
                  <span className="stat-value">{stats?.totalApplications || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Job Offers Sent</span>
                  <span className="stat-value">{stats?.totalOffers || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Avg Applications/Job</span>
                  <span className="stat-value">
                    {stats?.totalJobs && stats?.totalApplications ? (stats.totalApplications / stats.totalJobs).toFixed(1) : 0}
                  </span>
                </div>
              </div>

              <div className="analytics-card">
                <h3>Platform Health</h3>
                <div className="stat-row">
                  <span>Applicants</span>
                  <span className="stat-value">{stats?.totalApplicants || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Providers</span>
                  <span className="stat-value">{stats?.totalProviders || 0}</span>
                </div>
                <div className="stat-row">
                  <span>Ratio</span>
                  <span className="stat-value">
                    {stats?.totalApplicants && stats?.totalProviders ? (stats.totalApplicants / stats.totalProviders).toFixed(1) : 0}:1
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
