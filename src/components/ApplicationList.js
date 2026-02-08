import React from 'react';
import '../styles/components.css';

const ApplicationList = ({ applications, onDelete }) => {
  const getStatusColor = (status) => {
    const colors = {
      Applied: '#3498db',
      Interview: '#f39c12',
      Offer: '#27ae60',
      Rejected: '#e74c3c',
      Withdrawn: '#95a5a6',
    };
    return colors[status] || '#95a5a6';
  };

  if (applications.length === 0) {
    return <p className="no-data">No applications found</p>;
  }

  return (
    <div className="application-list">
      {applications.map((app) => (
        <div key={app._id} className="application-card">
          <div className="app-header">
            <h4>{app.jobId?.jobTitle}</h4>
            <span
              className="status-badge"
              style={{ backgroundColor: getStatusColor(app.status) }}
            >
              {app.status}
            </span>
          </div>
          <div className="app-details">
            <p>
              <strong>Company:</strong> {app.jobId?.providerId?.companyName}
            </p>
            <p>
              <strong>Location:</strong> {app.jobId?.location}
            </p>
              <p>
              <strong>Type:</strong> {app.jobId?.jobType}
            </p>
            <p>
              <strong>Applied:</strong>{' '}
              {new Date(app.appliedDate).toLocaleDateString()}
            </p>
            {app.interviewDate && (
              <p>
                <strong>Interview:</strong>{' '}
                {new Date(app.interviewDate).toLocaleDateString()}
              </p>
            )}
          </div>
          {onDelete && (
            <div className="app-actions">
              <button 
                onClick={() => onDelete(app._id)} 
                className="delete-app-btn"
                title="Withdraw application"
              >
                ❌ Withdraw
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ApplicationList;
