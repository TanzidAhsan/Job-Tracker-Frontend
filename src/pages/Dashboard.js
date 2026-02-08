import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { applicationAPI, jobAPI } from '../api/auth.api';
import StatCard from '../components/StatCard';
import ApplicationList from '../components/ApplicationList';
import '../styles/dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [suggestedJobs, setSuggestedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, appsRes, jobsRes] = await Promise.all([
        applicationAPI.getUserStats(),
        applicationAPI.getUserApplications({ limit: 100 }),
        jobAPI.getAllJobs({ limit: 50 }),
      ]);
      setStats(statsRes.data);
      setApplications(appsRes.data.applications);
      
      // Filter and sort jobs by skill match
      const suggestions = getSuggestedJobs(jobsRes.data.jobs || jobsRes.data || [], user?.skills || []);
      setSuggestedJobs(suggestions.slice(0, 6)); // Show top 6 suggestions
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSuggestedJobs = (jobs, userSkills) => {
    if (!userSkills || userSkills.length === 0) {
      return jobs.slice(0, 6); // If no skills, return first 6 jobs
    }

    const skillsLower = userSkills.map(s => s.toLowerCase());
    const scored = jobs.map(job => {
      let score = 0;
      const titleLower = (job.jobTitle || '').toLowerCase();
      const reqLower = (job.requirements || '').toLowerCase();
      const descLower = (job.description || '').toLowerCase();
      
      skillsLower.forEach(skill => {
        if (titleLower.includes(skill)) score += 3;
        if (reqLower.includes(skill)) score += 2;
        if (descLower.includes(skill)) score += 1;
      });
      
      return { ...job, score };
    });

    return scored
      .filter(job => job.score > 0)
      .sort((a, b) => b.score - a.score);
  };

  const handleQuickApply = async (jobId) => {
    navigate('/add-application', { state: { selectedJobId: jobId } });
  };

  const handleDeleteApplication = async (appId) => {
    try {
      await applicationAPI.deleteApplication(appId);
      addNotification('Application withdrawn successfully', 'success');
      fetchData();
    } catch (error) {
      addNotification(error.response?.data?.message || 'Failed to withdraw application', 'error');
    }
  };

  const handleExportCSV = () => {
    const headers = ['Job Title', 'Company', 'Status', 'Applied Date'];
    const rows = applications.map((app) => [
      app.jobId?.jobTitle,
      app.jobId?.providerId?.companyName,
      app.status,
      new Date(app.appliedDate).toLocaleDateString(),
    ]);

    const csv =
      [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'applications.csv';
    a.click();
  };

  const successRate = stats?.totalApplications > 0 
    ? Math.round(((stats?.offers || 0) / stats?.totalApplications) * 100) 
    : 0;

  const nextSteps = {
    hasApplications: applications.length > 0,
    hasInterview: stats?.interviews > 0,
    hasOffer: stats?.offers > 0,
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        {/* Welcome Section */}
        <div className="welcome-section">
          <div className="welcome-content">
            <h1>Welcome back, {user?.name}! 👋</h1>
            <p>Here's your job search overview</p>
          </div>
          <div className="quick-actions-inline">
            <button onClick={() => navigate('/jobs')} className="quick-action-btn">
              🔍 Search Jobs
            </button>
            <button onClick={handleExportCSV} className="quick-action-btn">
              📥 Export
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <StatCard
            title="Total Applied"
            value={stats?.totalApplications || 0}
            color="#667eea"
            icon="📌"
          />
          <StatCard
            title="Interviews"
            value={stats?.interviews || 0}
            color="#f39c12"
            icon="🎤"
          />
          <StatCard
            title="Offers"
            value={stats?.offers || 0}
            color="#27ae60"
            icon="🎉"
          />
          <StatCard
            title="Success Rate"
            value={`${successRate}%`}
            color="#e74c3c"
            icon="📈"
          />
        </div>

        {/* Journey Timeline */}
        {applications.length > 0 && (
          <div className="journey-section">
            <h3>📊 Your Application Journey</h3>
            <div className="status-timeline">
              <div className="timeline-item">
                <div className="timeline-dot" style={{ backgroundColor: '#667eea' }}>
                  {stats?.totalApplications || 0}
                </div>
                <div className="timeline-label">Applied</div>
              </div>
              <div className="timeline-arrow">→</div>
              <div className="timeline-item">
                <div className="timeline-dot" style={{ backgroundColor: '#f39c12' }}>
                  {stats?.interviews || 0}
                </div>
                <div className="timeline-label">Interviews</div>
              </div>
              <div className="timeline-arrow">→</div>
              <div className="timeline-item">
                <div className="timeline-dot" style={{ backgroundColor: '#27ae60' }}>
                  {stats?.offers || 0}
                </div>
                <div className="timeline-label">Offers</div>
              </div>
            </div>
          </div>
        )}

        {/* Suggested Jobs Section */}
        {suggestedJobs.length > 0 && (
          <div className="suggested-jobs-section">
            <div className="suggested-header">
              <h3>💡 Jobs Matched to Your Skills</h3>
              <p className="suggested-subtitle">
                {user?.skills && user?.skills.length > 0 
                  ? `Based on your skills: ${user?.skills.join(', ')}`
                  : 'Add your skills to get personalized recommendations'}
              </p>
            </div>
            <div className="suggested-jobs-grid">
              {suggestedJobs.map((job) => (
                <div key={job._id} className="suggested-job-card">
                  <div className="job-card-header">
                    <h4>{job.jobTitle}</h4>
                    <span className="salary-badge">
                      {job.salaryRange?.min ? `৳${job.salaryRange.min.toLocaleString()}-${job.salaryRange.max.toLocaleString()}` : 'Competitive'}
                    </span>
                  </div>
                  <p className="company-name">{job.providerId?.companyName}</p>
                  <div className="job-meta">
                    <span className="meta-item">📍 {job.location}</span>
                    <span className="meta-item">📅 {job.jobType}</span>
                  </div>
                  <button 
                    onClick={() => handleQuickApply(job._id)}
                    className="apply-now-btn"
                  >
                    Apply Now ✨
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suggestions */}
        {!nextSteps.hasApplications && suggestedJobs.length === 0 && (
          <div className="suggestion-banner">
            <div className="suggestion-content">
              <h4>🚀 Ready to get started?</h4>
              <p>Search for jobs and start applying today to land your dream role</p>
            </div>
            <button onClick={() => navigate('/jobs')} className="suggestion-btn">
              Explore Jobs →
            </button>
          </div>
        )}

        {nextSteps.hasInterview && !nextSteps.hasOffer && (
          <div className="suggestion-banner success">
            <div className="suggestion-content">
              <h4>🌟 Great progress!</h4>
              <p>You have {stats?.interviews} interview(s) scheduled. Keep applying while preparing!</p>
            </div>
          </div>
        )}

        {/* Applications Section */}
        <div className="applications-section">
          <div className="section-header">
            <div>
              <h3>Your Applications ({applications.length})</h3>
              <p className="section-subtitle">Track and manage your job applications</p>
            </div>
          </div>

          {applications.length > 0 ? (
            <>
              <div className="filter-bar">
                <input
                  type="text"
                  placeholder="🔍 Search by job title or company..."
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              </div>

              <ApplicationList
                applications={applications.filter(
                  (app) =>
                    !filter ||
                    app.jobId?.jobTitle
                      ?.toLowerCase()
                      .includes(filter.toLowerCase()) ||
                    app.jobId?.providerId?.companyName
                      ?.toLowerCase()
                      .includes(filter.toLowerCase())
                )}
                onDelete={handleDeleteApplication}
              />
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">🎯</div>
              <h4>No applications yet</h4>
              <p>Start your journey by exploring suggested jobs or searching for positions</p>
              <button onClick={() => navigate('/jobs')} className="empty-state-btn">
                Explore All Jobs
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};;

export default Dashboard;
