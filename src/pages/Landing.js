import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { jobAPI } from '../api/auth.api';
import Logo from '../components/Logo';
import '../styles/landing.css';

const Landing = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchPublicJobs();
  }, []);

  const fetchPublicJobs = async () => {
    try {
      const response = await jobAPI.getAllJobs({ limit: 100 });
      const allJobs = response.data.jobs || [];
      setJobs(allJobs);
      // Get first 3 jobs as featured
      setFeaturedJobs(allJobs.slice(0, 3));
      
      // Extract unique categories
      const uniqueCategories = ['All', ...new Set(allJobs.map(j => j.jobType).filter(Boolean))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyClick = () => {
    navigate('/login?redirect=apply');
  };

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

  const getFilteredJobs = () => {
    if (selectedCategory === 'All') {
      return jobs;
    }
    return jobs.filter(job => job.jobType === selectedCategory);
  };

  const filteredJobs = getFilteredJobs();

  return (
    <div className="landing-page">
      {/* Header/Navbar */}
      <header className="landing-header">
        <div className="header-container">
          <Link to="/" className="logo">
            <Logo size="medium" showText={true} variant="light" />
          </Link>
          <nav className="header-nav">
            <a href="#featured">Featured Jobs</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#all-jobs">All Jobs</a>
          </nav>
          <div className="header-actions">
            <Link to="/login" className="btn-secondary">Login</Link>
            <Link to="/register" className="btn-primary">Sign Up</Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Find Your Dream Job</h1>
          <p>Explore thousands of job opportunities with all the information you need.</p>
          <div className="hero-buttons">
            <Link to="/register" className="btn-large btn-primary">Get Started Now</Link>
            <a href="#all-jobs" className="btn-large btn-secondary">Browse Jobs</a>
          </div>
        </div>
        <div className="hero-stats">
          <div className="stat-card">
            <h3>{jobs.length}+</h3>
            <p>Active Jobs</p>
          </div>
          <div className="stat-card">
            <h3>1000+</h3>
            <p>Companies</p>
          </div>
          <div className="stat-card">
            <h3>24/7</h3>
            <p>Support</p>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      {featuredJobs.length > 0 && (
        <section id="featured" className="featured-jobs-section">
          <div className="section-container">
            <div className="section-header">
              <h2>Featured Jobs</h2>
              <p>Top opportunities available right now</p>
            </div>
            <div className="featured-jobs-grid">
              {featuredJobs.map((job) => (
                <div key={job._id} className="featured-job-card">
                  <div className="job-header">
                    <h3>{job.jobTitle}</h3>
                    <span className="job-type">{job.jobType}</span>
                  </div>
                  <p className="company-name">
                    {job.providerId?.companyName || 'Company'}
                  </p>
                  <div className="job-details">
                    <span className="detail">📍 {job.location}</span>
                    <span className="detail">💰 {formatSalary(job.salary)}</span>
                  </div>
                  <p className="job-description">{job.description?.substring(0, 100)}...</p>
                  <div className="job-skills">
                    {job.skills?.slice(0, 3).map((skill, idx) => (
                      <span key={idx} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                  <button className="btn-apply" onClick={handleApplyClick}>
                    View & Apply →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works Section */}
      <section id="how-it-works" className="how-it-works-section">
        <div className="section-container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Get hired in 4 simple steps</p>
          </div>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3>Create Account</h3>
              <p>Sign up and build your professional profile with your resume and skills.</p>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <h3>Browse Jobs</h3>
              <p>Search and filter thousands of job opportunities that match your profile.</p>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <h3>Apply & Track</h3>
              <p>Apply to jobs and track your applications in real-time from your dashboard.</p>
            </div>
            <div className="step-card">
              <div className="step-number">4</div>
              <h3>Get Hired</h3>
              <p>Hear back from companies and start your new journey with confidence.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-container">
          <div className="section-header">
            <h2>Why Choose NokriBazar?</h2>
            <p>We make job searching simple and effective</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Smart Search</h3>
              <p>Filter jobs by type, location, salary, and skills to find perfect matches.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Application Tracking</h3>
              <p>Track all your applications in one place and get real-time updates.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📄</div>
              <h3>Resume Builder</h3>
              <p>Create professional resumes with our built-in CV generator tool.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔔</div>
              <h3>Notifications</h3>
              <p>Get instant notifications about new jobs and application updates.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👤</div>
              <h3>Profile Management</h3>
              <p>Manage your profile, resume, and preferences all in one dashboard.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Support</h3>
              <p>24/7 customer support to help you with any questions or issues.</p>
            </div>
          </div>
        </div>
      </section>

      {/* All Jobs Section */}
      <section id="all-jobs" className="all-jobs-section">
        <div className="section-container">
          <div className="section-header">
            <h2>All Available Jobs ({filteredJobs.length})</h2>
            <p>Browse all open positions and find your next opportunity</p>
          </div>

          {/* Category Filter */}
          <div className="category-filter">
            {categories.map((category) => (
              <button
                key={category}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="loading">Loading jobs...</div>
          ) : filteredJobs.length > 0 ? (
            <div className="jobs-grid-layout">
              {filteredJobs.map((job) => (
                <div key={job._id} className="job-card-minimal">
                  <div className="job-card-header">
                    <h3>{job.jobTitle}</h3>
                    <span className="job-type-small">{job.jobType}</span>
                  </div>
                  <p className="job-company">{job.providerId?.companyName || 'Company'}</p>
                  <div className="job-card-details">
                    <span>📍 {job.location}</span>
                    <span>💼 {job.experience}+ yrs</span>
                  </div>
                  <div className="job-card-salary">
                    <strong>{formatSalary(job.salary)}</strong>
                  </div>
                  <button className="btn-small btn-primary" style={{ width: '100%' }} onClick={handleApplyClick}>
                    View Job →
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-jobs">
              <p>No jobs available in this category. Please check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Find Your Dream Job?</h2>
          <p>Join thousands of job seekers who have found success on NokriBazar.</p>
          <div className="cta-buttons">
            <Link to="/register" className="btn-large btn-primary">Sign Up for Free</Link>
            <Link to="/login" className="btn-large btn-secondary">Already have an account?</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-container">
          <div className="footer-content">
            <div className="footer-section">
              <h4>NokriBazar | নোকরী বাজার</h4>
              <p>Your trusted platform for finding and managing job opportunities in Bangladesh.</p>
            </div>
            <div className="footer-section">
              <h4>Quick Links</h4>
              <ul>
                <li><a href="#featured">Featured Jobs</a></li>
                <li><a href="#how-it-works">How It Works</a></li>
                <li><a href="#all-jobs">All Jobs</a></li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Account</h4>
              <ul>
                <li><Link to="/login">Login</Link></li>
                <li><Link to="/register">Sign Up</Link></li>
                <li><a href="/help">Help & Support</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 NokriBazar | নোকরী বাজার. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
