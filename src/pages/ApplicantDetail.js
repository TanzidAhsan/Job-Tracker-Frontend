import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationAPI, providerAPI } from '../api/auth.api';
import { useNotification } from '../context/NotificationContext';
import '../styles/detail-page.css';

const ApplicantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const fetchApplication = async () => {
    try {
      setLoading(true);
      const response = await applicationAPI.getApplicationById(id);
      const appData = response.data.application || response.data;
      if (!appData) {
        throw new Error('No application data received');
      }
      setApplication(appData);
    } catch (error) {
      console.error('Error fetching application:', error);
      addNotification(error.response?.data?.message || 'Failed to load applicant details', 'error');
      setTimeout(() => navigate('/provider-dashboard'), 1500);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      setStatusUpdating(true);
      await applicationAPI.updateApplicationStatus(id, { status: newStatus });
      setApplication((prev) => ({ ...prev, status: newStatus }));
      addNotification(`Status updated to ${newStatus}`, 'success');
    } catch (error) {
      addNotification('Failed to update status', 'error');
    } finally {
      setStatusUpdating(false);
    }
  };

  const downloadResume = async () => {
    try {
      console.log('Downloading resume for application:', id);
      const response = await applicationAPI.downloadApplicationResume(id);
      console.log('Download response:', {
        status: response.status,
        contentType: response.headers['content-type'],
        dataType: typeof response.data,
        dataSize: response.data?.size || response.data?.length || 'unknown'
      });
      
      if (!response.data) {
        throw new Error('No data received from server');
      }
      
      // response.data is already a Blob when responseType is 'blob'
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `resume-${application.userId?.name || 'applicant'}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      addNotification('Resume downloaded successfully', 'success');
    } catch (error) {
      console.error('Download error:', error);
      console.error('Error response:', error.response?.data);
      
      // Provide more specific error messages
      let errorMessage = 'Failed to download resume';
      if (error.response?.status === 404) {
        errorMessage = error.response?.data?.message || 'Resume not available. The applicant has not uploaded a resume.';
      } else if (error.response?.status === 403) {
        errorMessage = 'You are not authorized to download this resume.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      addNotification(errorMessage, 'error');
    }
  };

  if (loading) {
    return <div className="detail-page"><div className="loading">Loading...</div></div>;
  }

  if (!application) {
    return (
      <div className="detail-page">
        <div className="error">Application not found</div>
      </div>
    );
  }

  const statuses = ['Applied', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];

  return (
    <div className="detail-page">
      <div className="detail-header">
        <button onClick={() => navigate(-1)} className="back-btn">
          ← Back
        </button>
        <h1>Applicant: {application.userId?.name}</h1>
      </div>

      <div className="detail-content">
        <div className="detail-card">
          <h2>Applicant Information</h2>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Name</label>
              <p>{application.userId?.name}</p>
            </div>
            <div className="detail-item">
              <label>Email</label>
              <p>{application.userId?.email}</p>
            </div>
            <div className="detail-item">
              <label>Phone</label>
              <p>{application.userId?.phone || 'N/A'}</p>
            </div>
            <div className="detail-item">
              <label>Location</label>
              <p>{application.userId?.location || 'N/A'}</p>
            </div>
            <div className="detail-item">
              <label>Experience</label>
              <p>{application.userId?.experience || 'N/A'} years</p>
            </div>
            <div className="detail-item">
              <label>Current Status</label>
              <p className={`status-badge ${application.status.toLowerCase()}`}>
                {application.status}
              </p>
            </div>
          </div>

          <div className="detail-item full">
            <label>Skills</label>
            <div className="skills-list">
              {Array.isArray(application.userId?.skills) 
                ? application.userId.skills.map((skill, idx) => (
                    <span key={idx} className="skill-badge">
                      {typeof skill === 'string' ? skill.trim() : skill}
                    </span>
                  ))
                : application.userId?.skills?.split(',').map((skill, idx) => (
                    <span key={idx} className="skill-badge">
                      {skill.trim()}
                    </span>
                  ))
              }
            </div>
          </div>

          <div className="detail-item full">
            <label>Cover Letter</label>
            <p>{application.coverLetter || 'No cover letter provided'}</p>
          </div>

          <div className="detail-item">
            <label>Applied Date</label>
            <p>{new Date(application.appliedDate).toLocaleDateString()}</p>
          </div>

          <div className="detail-item">
            <label>Applied For</label>
            <p>{application.jobId?.jobTitle}</p>
          </div>
        </div>

        <div className="detail-card">
          <h2>Actions</h2>
          <div className="action-buttons">
            <button onClick={downloadResume} className="btn btn-primary">
              📥 Download Resume
            </button>
            <div className="status-buttons">
              <label>Change Status:</label>
              <div className="status-buttons-group">
                {statuses.map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    disabled={statusUpdating || application.status === status}
                    className={`btn btn-status ${
                      application.status === status ? 'active' : ''
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicantDetail;
