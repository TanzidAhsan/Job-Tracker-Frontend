import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobAPI, providerAPI } from '../api/auth.api';
import { useNotification } from '../context/NotificationContext';
import '../styles/detail-page.css';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      setLoading(true);
      const response = await jobAPI.getJobById(id);
      setJob(response.data.job || response.data);
    } catch (error) {
      addNotification('Failed to load job details', 'error');
      navigate('/provider-dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="detail-page"><div className="loading">Loading...</div></div>;
  }

  if (!job) {
    return (
      <div className="detail-page">
        <div className="error">Job not found</div>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <div className="detail-header">
        <button onClick={() => navigate(-1)} className="back-btn">
          ← Back
        </button>
        <h1>{job.jobTitle}</h1>
      </div>

      <div className="detail-content">
        <div className="detail-card">
          <h2>Job Details</h2>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Company</label>
              <p>{job.providerId?.companyName || 'N/A'}</p>
            </div>
            <div className="detail-item">
              <label>Location</label>
              <p>{job.location}</p>
            </div>
            <div className="detail-item">
              <label>Job Type</label>
              <p>{job.jobType}</p>
            </div>
            <div className="detail-item">
              <label>Experience Required</label>
              <p>{job.experience}+ years</p>
            </div>
            <div className="detail-item">
              <label>Salary Range</label>
              <p>
                {typeof job.salary === 'object'
                  ? `৳${job.salary.min?.toLocaleString('bn-BD')} - ৳${job.salary.max?.toLocaleString('bn-BD')} BDT`
                  : `৳${job.salary?.toLocaleString('bn-BD')} BDT`}
              </p>
            </div>
            <div className="detail-item">
              <label>Applications</label>
              <p>{job.applicationsCount || 0}</p>
            </div>
          </div>

          <div className="detail-item full">
            <label>Description</label>
            <p>{job.description}</p>
          </div>

          <div className="detail-item full">
            <label>Required Qualifications</label>
            <p>{job.qualification}</p>
          </div>

          <div className="detail-item full">
            <label>Required Skills</label>
            <div className="skills-list">
              {job.skills?.map((skill, idx) => (
                <span key={idx} className="skill-badge">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="detail-item">
            <label>Application Deadline</label>
            <p>{new Date(job.deadline).toLocaleDateString()}</p>
          </div>

          <div className="detail-item">
            <label>Posted Date</label>
            <p>{new Date(job.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
