import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { providerAPI } from '../api/auth.api';
import '../styles/profile.css';

const ProviderProfile = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [formData, setFormData] = useState({
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    companyWebsite: '',
    industry: '',
    location: '',
    description: '',
    employeeCount: '',
  });
  const [companyDocs, setCompanyDocs] = useState([]);
  const [existingDocs, setExistingDocs] = useState([]);
  const [companyLogo, setCompanyLogo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await providerAPI.getProfile();
        const p = res.data;
        setFormData({
          companyName: p.companyName || user?.companyName || '',
          companyEmail: p.companyEmail || user?.companyEmail || '',
          companyPhone: p.companyPhone || '',
          companyWebsite: p.companyWebsite || '',
          industry: p.industry || '',
          location: p.location || '',
          description: p.description || '',
          employeeCount: p.employeeCount || '',
        });
        // existing docs (may contain binary data) - show filenames only
        setExistingDocs((p.companyDocs || []).map((d, idx) => ({ _id: idx, filename: d.filename, contentType: d.contentType })));
      } catch (err) {
        // ignore
      }
    };
    load();
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDocsChange = (e) => {
    const files = Array.from(e.target.files || []);
    setCompanyDocs(files);
  };

  const handleLogoChange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) setCompanyLogo(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const form = new FormData();
      Object.keys(formData).forEach((k) => form.append(k, formData[k] || ''));
      companyDocs.forEach((f) => form.append('companyDocs', f));
      if (companyLogo) form.append('companyLogo', companyLogo);

      // Use fetch so multipart boundaries are set automatically
      const token = localStorage.getItem('token');
      const base = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${base}/provider/profile`, {
        method: 'PUT',
        headers,
        body: form,
      });

      const data = await res.json();
      if (res.ok) {
        addNotification('Provider profile updated successfully', 'success');
        // refresh auth user info
        try { await refreshUser(); } catch (e) {}
        // refresh list of existing docs from server
        try {
          const r2 = await providerAPI.getProfile();
          const p2 = r2.data;
          setExistingDocs((p2.companyDocs || []).map((d, idx) => ({ _id: idx, filename: d.filename, contentType: d.contentType })));
        } catch (err) {}
        navigate('/provider-dashboard');
      } else {
        throw new Error(data.message || 'Failed to update provider profile');
      }
    } catch (err) {
      console.error('Provider update error:', err);
      addNotification(err.message || 'Failed to update provider profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResubmit = async () => {
    try {
      setLoading(true);
      await providerAPI.resubmit();
      addNotification('Profile resubmitted for verification', 'success');
      try { await refreshUser(); } catch (e) {}
    } catch (err) {
      console.error('Resubmit error', err);
      addNotification(err.response?.data?.message || 'Failed to resubmit profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <h1>Company Profile</h1>
        </div>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-section">
            <h2>Company Information</h2>
            <div className="form-group">
              <label>Company Name</label>
              <input name="companyName" value={formData.companyName} onChange={handleChange} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Company Email</label>
                <input name="companyEmail" value={formData.companyEmail} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input name="companyPhone" value={formData.companyPhone} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label>Website</label>
              <input name="companyWebsite" value={formData.companyWebsite} onChange={handleChange} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Industry</label>
                <input name="industry" value={formData.industry} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input name="location" value={formData.location} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows={4} />
            </div>
            <div className="form-group">
              <label>Employee Count</label>
              <select name="employeeCount" value={formData.employeeCount} onChange={handleChange}>
                <option value="">Select</option>
                <option value="1-10">1-10 employees</option>
                <option value="11-50">11-50 employees</option>
                <option value="51-200">51-200 employees</option>
                <option value="201-500">201-500 employees</option>
                <option value="500+">500+ employees</option>
              </select>
            </div>
          </div>

          <div className="form-section">
            <h2>Verification Documents</h2>
            <div className="file-upload-box">
              <input type="file" accept="application/pdf" multiple onChange={handleDocsChange} id="company-docs-upload" />
              <label htmlFor="company-docs-upload" className="file-label">📄 Upload company docs (PDF)</label>
              {companyDocs.length > 0 && (
                <div className="new-file-section">
                  {companyDocs.map((f) => <p key={f.name} className="file-name">✓ {f.name}</p>)}
                </div>
              )}
            </div>

              {existingDocs.length > 0 && (
                <div style={{ marginTop: 24 }}>
                  <h3 className="document-section-title">📋 Previously uploaded documents</h3>
                  <div className="document-list">
                    {existingDocs.map((d) => (
                      <div key={d._id} className="document-item">
                        <div className="document-name">{d.filename || 'document.pdf'}</div>
                        <div className="document-actions">
                          <button type="button" className="download-doc-btn" onClick={async () => {
                            try {
                              // attempt to download via admin endpoint is not available; call provider getProfile to re-fetch blob or use a dedicated endpoint if needed
                              const base = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
                              const token = localStorage.getItem('token');
                              const headers = { Authorization: `Bearer ${token}` };
                              const resp = await fetch(`${base}/provider/profile`, { headers });
                              const body = await resp.json();
                              const docs = body.companyDocs || [];
                              const doc = docs[d._id];
                              if (doc && doc.data) {
                                // backend returns binary as base64? If not, better to add a dedicated download endpoint. Fallback: notify user.
                                addNotification('Download not supported from this UI. Please contact admin.', 'info');
                              } else {
                                addNotification('Document data not available for download', 'warning');
                              }
                            } catch (err) {
                              addNotification('Failed to fetch document', 'error');
                            }
                          }}>👁️ View</button>
                          <button type="button" className="delete-doc-btn" onClick={async () => {
                            try {
                              await providerAPI.deleteDoc(d._id);
                              addNotification('Document removed', 'success');
                              // refresh existing docs
                              const r3 = await providerAPI.getProfile();
                              const p3 = r3.data;
                              setExistingDocs((p3.companyDocs || []).map((dd, idx) => ({ _id: idx, filename: dd.filename, contentType: dd.contentType })));
                            } catch (err) {
                              console.error('Delete doc error', err);
                              addNotification(err.response?.data?.message || 'Failed to remove document', 'error');
                            }
                          }}>🗑️ Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="file-upload-box">
              <input type="file" accept="image/*" onChange={handleLogoChange} id="company-logo-upload" />
              <label htmlFor="company-logo-upload" className="file-label">🏢 Upload company logo (image)</label>
              {companyLogo && <p className="file-name">✓ {companyLogo.name}</p>}
            </div>
          </div>

          <div className="button-group">
            <button type="submit" className="submit-btn" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
            <button type="button" onClick={handleResubmit} className="action-btn" disabled={loading}>♻️ Resubmit for verification</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProviderProfile;
