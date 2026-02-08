import React, { useState } from 'react';
import { applicationAPI } from '../api/auth.api';
import '../styles/modal.css';

const ApplyModal = ({ job, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    jobId: job._id,
    coverLetter: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setError('Only PDF files are allowed');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setResumeFile(file);
      setError('');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      setError('Please upload your resume');
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append('jobId', formData.jobId);
      form.append('coverLetter', formData.coverLetter);
      form.append('resume', resumeFile);

      await applicationAPI.createApplication(form);
      setError('');
      onSuccess();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to submit application'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          ✕
        </button>

        <h2>Apply for Position</h2>

        <div className="job-info">
          <h3>{job.jobTitle}</h3>
          <p>{job.providerId?.companyName}</p>
        </div>

        <form onSubmit={handleSubmit} className="apply-form">
          <div className="form-group">
            <label>Cover Letter (Optional)</label>
            <textarea
              name="coverLetter"
              value={formData.coverLetter}
              onChange={handleChange}
              placeholder="Tell the employer why you're a great fit..."
              rows="4"
            />
          </div>

          <div className="form-group">
            <label>Resume (Required)</label>
            <div className="file-upload-box">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                id="resume-upload"
              />
              <label htmlFor="resume-upload" className="file-label">
                📄 Select your resume (PDF only, max 5MB)
              </label>
              {resumeFile && (
                <div className="file-preview">
                  <p>✓ {resumeFile.name}</p>
                  <button
                    type="button"
                    onClick={() => setResumeFile(null)}
                    className="remove-file"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyModal;
