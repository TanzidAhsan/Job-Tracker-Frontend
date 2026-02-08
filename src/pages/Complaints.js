import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { complaintAPI } from '../api/auth.api';
import '../styles/complaints.css';

const Complaints = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    targetType: 'user',
    targetId: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.message.trim()) {
      setMessage('Please describe your complaint');
      return;
    }

    setLoading(true);
    try {
      await complaintAPI.createComplaint(formData);
      setMessage('Complaint submitted successfully');
      setSubmitted(true);
      setFormData({
        targetType: 'user',
        targetId: '',
        message: '',
      });
      setTimeout(() => {
        setMessage('');
      }, 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="complaints-page">
      <div className="complaints-container">
        <div className="complaints-header">
          <h1>Help Center</h1>
          <p>Submit a complaint or get help with any issues</p>
        </div>

        <div className="complaints-content">
          <div className="complaint-form-section">
            <h2>Submit a Complaint</h2>
            <form onSubmit={handleSubmit} className="complaint-form">
              <div className="form-group">
                <label>Issue Type</label>
                <select
                  name="targetType"
                  value={formData.targetType}
                  onChange={handleChange}
                >
                  <option value="user">About a User</option>
                  <option value="provider">About a Provider</option>
                  <option value="job">About a Job</option>
                  <option value="application">About an Application</option>
                </select>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Please describe the issue in detail..."
                  rows="6"
                  required
                />
              </div>

              {message && (
                <div
                  className={`message ${
                    message.includes('success') ? 'success' : 'error'
                  }`}
                >
                  {message}
                </div>
              )}

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </form>
          </div>

          <div className="complaint-faq-section">
            <h2>Frequently Asked Questions</h2>
            <div className="faq-items">
              <details>
                <summary>How long does it take to review my complaint?</summary>
                <p>
                  Most complaints are reviewed within 24-48 hours. Complex cases
                  may take longer.
                </p>
              </details>

              <details>
                <summary>What information should I include?</summary>
                <p>
                  Please include specific details: dates, times, names, and any
                  reference IDs that might help our team investigate.
                </p>
              </details>

              <details>
                <summary>Will my complaint be kept confidential?</summary>
                <p>
                  Yes, your complaint and personal information are kept
                  confidential during our review process.
                </p>
              </details>

              <details>
                <summary>What if I need immediate help?</summary>
                <p>
                  For urgent issues, please contact our support team directly
                  at support@jobtracker.com
                </p>
              </details>

              <details>
                <summary>Can I track the status of my complaint?</summary>
                <p>
                  Yes, you can view all your complaints and their statuses in
                  your dashboard.
                </p>
              </details>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Complaints;
