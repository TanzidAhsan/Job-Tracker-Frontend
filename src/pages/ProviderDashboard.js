import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { providerAPI, jobAPI, applicationAPI } from '../api/auth.api';
import StatCard from '../components/StatCard';
import '../styles/dashboard.css';

const ProviderDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [stats, setStats] = useState(null);
  const [provider, setProvider] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);



  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('Fetching provider dashboard data...');
      
      // Fetch provider profile first
      let profileRes = null;
      try {
        profileRes = await providerAPI.getProfile();
        console.log('Profile fetched:', profileRes.data);
        setProvider(profileRes.data);
      } catch (err) {
        console.error('Error fetching profile:', err);
      }

      // Fetch other data in parallel
      const [statsRes, jobsRes, applicantsRes] = await Promise.all([
        providerAPI.getStats().catch(err => { console.error('Stats error:', err); return null; }),
        jobAPI.getProviderJobs({ limit: 100 }).catch(err => { console.error('Jobs error:', err); return null; }),
        providerAPI.getApplicants({ limit: 100 }).catch(err => { console.error('Applicants error:', err); return null; }),
      ]);
      
      if (statsRes) {
        console.log('Stats loaded:', statsRes.data);
        setStats(statsRes.data);
      }
      if (jobsRes) {
        console.log('Jobs loaded:', jobsRes.data.jobs?.length || 0);
        setJobs(jobsRes.data.jobs);
      }
      if (applicantsRes) {
        console.log('Applicants loaded:', applicantsRes.data.applicants?.length || 0);
        setApplicants(applicantsRes.data.applicants);
      }
    } catch (error) {
      console.error('Critical error fetching data:', error);
      addNotification('Error loading dashboard data. Please refresh the page.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    try {
      await jobAPI.deleteJob(jobId);
      addNotification('Job deleted successfully', 'success');
      fetchData();
    } catch (error) {
      addNotification(error.response?.data?.message || 'Failed to delete job', 'error');
    }
  };

  const handleEditJob = (jobId) => {
    navigate(`/create-job?edit=${jobId}`);
  };



  if (loading) return <div className="loading">Loading...</div>;

  const isVerified = provider?.verificationStatus === 'verified';

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        {!isVerified && (
          <div style={{
            background: '#fff3cd',
            border: '2px solid #ffc107',
            borderRadius: '10px',
            padding: '16px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '24px' }}>⚠️</span>
            <div>
              <strong>Verification Pending</strong>
              <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '14px' }}>
                Your provider account is awaiting admin verification. You cannot post jobs until your account is verified. We'll notify you once verification is complete.
              </p>
            </div>
          </div>
        )}
        
        <h2>Welcome, {user?.name}!</h2>

        <div className="stats-grid">
          <StatCard
            title="Total Jobs"
            value={stats?.totalJobs || 0}
            color="#3498db"
          />
          <StatCard
            title="Total Applicants"
            value={stats?.totalApplicants || 0}
            color="#f39c12"
          />
          <StatCard
            title="Offers Made"
            value={stats?.offersMade || 0}
            color="#27ae60"
          />
          <StatCard
            title="Interviews"
            value={stats?.interviewsScheduled || 0}
            color="#9b59b6"
          />
        </div>

        <div className="applications-section">
          <div className="section-header">
            <h3>Posted Jobs</h3>
            <button 
              onClick={() => {
                if (!isVerified) {
                  addNotification('You must be verified by admin before posting jobs', 'warning');
                  return;
                }
                navigate('/create-job');
              }}
              disabled={!isVerified}
              style={{ opacity: isVerified ? 1 : 0.5, cursor: isVerified ? 'pointer' : 'not-allowed' }}
            >
              + Create Job
            </button>
          </div>
          <div className="card-list jobs-list">
            {jobs.map((job) => (
              <div className="card-item job-card" key={job._id}>
                <div className="card-main">
                  <h4>{job.jobTitle}</h4>
                  <p className="muted">{job.location} • {job.jobType}</p>
                  <p className="muted">Applicants: {job.applicationsCount} • Posted: {new Date(job.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="card-actions">
                  <button onClick={() => navigate(`/job/${job._id}`)} className="view-btn">👁️ View</button>
                  <button onClick={() => handleEditJob(job._id)} className="edit-btn">✏️ Edit</button>
                  <button onClick={() => handleDeleteJob(job._id)} className="delete-btn">🗑️ Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="applications-section">
          <h3>Recent Applicants</h3>
          {applicants.length === 0 ? (
            <p style={{ color: '#666', fontStyle: 'italic', padding: '20px' }}>No applicants yet</p>
          ) : (
            <div className="card-list applicants-list">
              {applicants.slice(0, 10).map((app) => (
                <div className="card-item applicant-card" key={app._id}>
                  <div className="card-main">
                    <h4>{app.userId?.name}</h4>
                    <p className="muted">{app.jobId?.jobTitle}</p>
                    <p className={`status-badge ${app.status.toLowerCase()}`}>{app.status}</p>
                    <p className="muted">Applied: {new Date(app.appliedDate).toLocaleDateString()}</p>
                  </div>
                  <div className="card-actions">
                    <button onClick={() => navigate(`/applicant/${app._id}`)} className="view-btn">View</button>
                    <button onClick={async () => {
                      try {
                        console.log('Downloading resume for application:', app._id);
                        const res = await applicationAPI.downloadApplicationResume(app._id);
                        console.log('Resume download response:', res);
                        // res.data is already a Blob when responseType is 'blob'
                        const url = window.URL.createObjectURL(res.data);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `resume-${app.userId?.name || 'applicant'}.pdf`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        window.URL.revokeObjectURL(url);
                        addNotification('Resume downloaded successfully', 'success');
                      } catch (err) {
                        console.error('CV download error:', err);
                        addNotification(err.response?.data?.message || 'Failed to download resume', 'error');
                      }
                    }} className="download-btn">Download CV</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;
