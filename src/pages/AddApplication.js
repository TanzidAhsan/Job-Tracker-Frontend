import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { applicationAPI, jobAPI } from '../api/auth.api';
import '../styles/form.css';

const AddApplication = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    jobId: '',
    coverLetter: '',
    resumeUsed: '',
  });

  React.useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await jobAPI.getAllJobs({ limit: 1000 });
      setJobs(res.data.jobs);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await applicationAPI.createApplication(formData);
      addNotification('Application submitted successfully!', 'success');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (error) {
      addNotification(
        error.response?.data?.message || 'Error submitting application',
        'error'
      );
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="form-container">
      <div className="form-box">
        <h2>Apply for a Job</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="jobId">Select Job *</label>
            <select
              id="jobId"
              name="jobId"
              value={formData.jobId}
              onChange={handleChange}
              required
            >
              <option value="">Choose a job...</option>
              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.jobTitle} - {job.jobId?.providerId?.companyName}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="coverLetter">Cover Letter</label>
            <textarea
              id="coverLetter"
              name="coverLetter"
              value={formData.coverLetter}
              onChange={handleChange}
              rows="5"
              placeholder="Write your cover letter..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="resumeUsed">Resume Link</label>
            <input
              type="text"
              id="resumeUsed"
              name="resumeUsed"
              value={formData.resumeUsed}
              onChange={handleChange}
              placeholder="URL to your resume"
            />
          </div>

          <button type="submit" className="submit-btn">
            Submit Application
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="cancel-btn"
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddApplication;
