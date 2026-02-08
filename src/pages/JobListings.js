import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobAPI } from '../api/auth.api';
import ApplyModal from '../components/ApplyModal';
import '../styles/jobs.css';

const JobListings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filters, setFilters] = useState({
    jobType: '',
    location: '',
    search: '',
  });
  const [applyingJob, setApplyingJob] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 0 });

  useEffect(() => {
    fetchJobs();
  }, [filters, page]);

  const formatSalary = (salary) => {
    if (!salary) return 'আলোচনাসাপেক্ষ';
    if (typeof salary === 'object') {
      if (salary.min && salary.max) {
        return `৳${salary.min?.toLocaleString('bn-BD')}-৳${salary.max?.toLocaleString('bn-BD')}`;
      }
      return 'আলোচনাসাপেক্ষ';
    }
    return `৳${Number(salary).toLocaleString('bn-BD')}`;
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const queryParams = {
        ...filters,
        page,
        limit: 12,
      };
      const response = await jobAPI.getAllJobs(queryParams);
      setJobs(response.data.jobs);
      setPagination(response.data.pagination);
      
      // Extract unique categories from all jobs fetched
      const uniqueTypes = ['All', ...new Set(response.data.jobs.map(j => j.jobType).filter(Boolean))];
      setCategories(uniqueTypes);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    if (category === 'All') {
      setFilters({ ...filters, jobType: '' });
    } else {
      setFilters({ ...filters, jobType: category });
    }
    setPage(1);
  };

  const handleApply = (job) => {
    if (user?.role === 'applicant') {
      setApplyingJob(job);
    } else {
      navigate('/login');
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
    setPage(1);
  };

  if (loading && jobs.length === 0) {
    return <div className="loading-page">Loading jobs...</div>;
  }

  return (
    <div className="jobs-page">
      <div className="jobs-header">
        <h1>Job Openings</h1>
        <p>Explore opportunities and apply today</p>
      </div>

      <div className="jobs-container">
        <aside className="filters-sidebar">
          <h3>Filters</h3>

          <div className="filter-group">
            <label>Search</label>
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Job title, company..."
            />
          </div>

          <div className="filter-group">
            <label>Job Type</label>
            <select
              name="jobType"
              value={filters.jobType}
              onChange={handleFilterChange}
            >
              <option value="">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Location</label>
            <input
              type="text"
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
              placeholder="City or country..."
            />
          </div>

          <button
            onClick={() =>
              setFilters({ jobType: '', location: '', search: '' })
            }
            className="clear-filters"
          >
            Clear Filters
          </button>
        </aside>

        <main className="jobs-main">
          <div className="jobs-count">
            Found {pagination.total} job{pagination.total !== 1 ? 's' : ''}
          </div>

          <div className="category-filter">
            {categories.map((category) => (
              <button
                key={category}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => handleCategoryChange(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {jobs.length === 0 ? (
            <div className="no-jobs">
              <p>No jobs found matching your criteria. Try adjusting your filters.</p>
            </div>
          ) : (
            <>
              <div className="jobs-grid">
                {jobs.map((job) => (
                  <div key={job._id} className="job-card">
                    <div className="job-card-header">
                      <h3>{job.jobTitle}</h3>
                      <span className="job-type">{job.jobType}</span>
                    </div>

                    <p className="company-name">
                      {job.providerId?.companyName || 'Company'}
                    </p>

                    <div className="job-details">
                      <span className="detail">📍 {job.location}</span>
                      <span className="detail">💼 {job.experience}+ years</span>
                    </div>

                    <p className="job-description">{job.description}</p>

                    <div className="job-meta">
                      <span className="salary">
                        {formatSalary(job.salary)}
                      </span>
                      <span className="applicants">
                        {job.applicationsCount || 0} applicants
                      </span>
                    </div>

                    <div className="job-skills">
                      {job.skills?.slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="skill-tag">
                          {skill}
                        </span>
                      ))}
                      {job.skills?.length > 3 && (
                        <span className="skill-tag more">
                          +{job.skills.length - 3} more
                        </span>
                      )}
                    </div>

                    <div className="job-deadline">
                      Deadline: {new Date(job.deadline).toLocaleDateString()}
                    </div>

                    <button
                      onClick={() => handleApply(job)}
                      className="apply-btn"
                    >
                      Apply Now
                    </button>
                  </div>
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                  >
                    ← Previous
                  </button>
                  <span>
                    Page {page} of {pagination.pages}
                  </span>
                  <button
                    onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                    disabled={page === pagination.pages}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {applyingJob && (
        <ApplyModal
          job={applyingJob}
          onClose={() => setApplyingJob(null)}
          onSuccess={() => {
            setApplyingJob(null);
            fetchJobs();
          }}
        />
      )}
    </div>
  );
};

export default JobListings;
