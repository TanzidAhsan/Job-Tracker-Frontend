import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Logo from '../components/Logo';
import '../styles/auth-new.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'applicant',
    // Applicant fields
    location: '',
    skills: '',
    experience: '',
    resume: null,
    // Provider fields
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    companyType: '',
    companySize: '',
    companyWebsite: '',
    companyLocation: '',
    companyDescription: '',
    taxId: '',
    businessLicense: '',
  });
  const [resumeFileName, setResumeFileName] = useState('');
  const [companyDocs, setCompanyDocs] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const fileInputRef = React.useRef(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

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
      setFormData({
        ...formData,
        resume: file,
      });
      setResumeFileName(file.name);
      setError('');
    }
  };

  const handleCompanyDocsChange = (e) => {
    const files = Array.from(e.target.files || []);
    console.log('Company docs selected:', files.length, files.map(f => ({ name: f.name, size: f.size, type: f.type })));
    const invalid = files.find((f) => f.type !== 'application/pdf' || f.size > 5 * 1024 * 1024);
    if (invalid) {
      setError('Company documents must be PDF and less than 5MB');
      return;
    }
    setCompanyDocs(files);
    setError('');
  };

  const handleFileInputClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('email', formData.email);
      submitData.append('password', formData.password);
      submitData.append('phone', formData.phone);
      submitData.append('role', formData.role);

      if (formData.role === 'applicant') {
        submitData.append('location', formData.location);
        submitData.append('skills', formData.skills);
        submitData.append('experience', formData.experience);
        if (formData.resume) {
          submitData.append('resume', formData.resume);
        }
      } else if (formData.role === 'provider') {
        submitData.append('companyName', formData.companyName);
        submitData.append('companyEmail', formData.companyEmail);
        submitData.append('companyPhone', formData.companyPhone);
        submitData.append('companyType', formData.companyType);
        submitData.append('companySize', formData.companySize);
        submitData.append('companyWebsite', formData.companyWebsite);
        submitData.append('companyLocation', formData.companyLocation);
        submitData.append('companyDescription', formData.companyDescription);
        submitData.append('taxId', formData.taxId);
        submitData.append('businessLicense', formData.businessLicense || '');
        // Attach any company verification PDFs
        console.log('Company docs to submit:', companyDocs, 'Count:', companyDocs?.length);
        if (companyDocs && companyDocs.length) {
          companyDocs.forEach((f, idx) => {
            console.log(`Appending doc ${idx}:`, f.name, f.size, f.type);
            submitData.append('companyDocs', f);
          });
        }
      }

      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        body: submitData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      localStorage.setItem('token', data.token);
      
      if (data.user.role === 'applicant') {
        navigate('/dashboard');
      } else if (data.user.role === 'provider') {
        navigate('/provider-dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container-new register-layout">
        <div className="auth-left">
          <div className="auth-branding">
            <Logo size="large" showText={true} variant="light" />
          </div>
          <div className="auth-features">
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Create your professional profile</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Upload your resume once</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Apply to jobs instantly</span>
            </div>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-form-wrapper register-form">
            <h2>Get Started</h2>
            <p className="auth-subtitle">Create your account and find your dream job</p>
            
            {error && (
              <div className="error-message-new">
                <span className="error-icon">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form-new">
              {/* Basic Fields */}
              <div className="form-group-new">
                <label htmlFor="name">Full Name *</label>
                <div className="input-wrapper">
                  <span className="input-icon">👤</span>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                  />
                </div>
              </div>

              <div className="form-group-new">
                <label htmlFor="email">Email Address *</label>
                <div className="input-wrapper">
                  <span className="input-icon">📧</span>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div className="form-group-new">
                <label htmlFor="password">Password *</label>
                <div className="input-wrapper">
                  <span className="input-icon">🔒</span>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    minLength="6"
                  />
                </div>
                <small style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                  At least 6 characters
                </small>
              </div>

              <div className="form-group-new">
                <label htmlFor="phone">Phone Number *</label>
                <div className="input-wrapper">
                  <span className="input-icon">📱</span>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 123-4567"
                    required
                  />
                </div>
              </div>

              <div className="form-group-new">
                <label htmlFor="role">Register As *</label>
                <div className="input-wrapper">
                  <span className="input-icon">🎯</span>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                    style={{
                      flex: 1,
                      border: 'none',
                      outline: 'none',
                      padding: '12px 0',
                      fontSize: '14px',
                      background: 'none',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="applicant">Job Applicant 🔍</option>
                    <option value="provider">Job Provider (Company) 🏢</option>
                  </select>
                </div>
              </div>

              {/* Applicant Fields */}
              {formData.role === 'applicant' && (
                <>
                  <div className="form-group-new">
                    <label htmlFor="location">Location/City</label>
                    <div className="input-wrapper">
                      <span className="input-icon">📍</span>
                      <input
                        type="text"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="New York, NY"
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="skills">Skills (comma-separated)</label>
                    <div className="input-wrapper">
                      <span className="input-icon">⚡</span>
                      <input
                        type="text"
                        id="skills"
                        name="skills"
                        value={formData.skills}
                        onChange={handleChange}
                        placeholder="JavaScript, React, UI Design"
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="experience">Years of Experience</label>
                    <div className="input-wrapper">
                      <span className="input-icon">📊</span>
                      <input
                        type="number"
                        id="experience"
                        name="experience"
                        value={formData.experience}
                        onChange={handleChange}
                        min="0"
                        max="70"
                        placeholder="5"
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label>Resume (PDF) *</label>
                    <div
                      className="file-upload-box"
                      onClick={handleFileInputClick}
                      style={{
                        border: '2px dashed #e0e0e0',
                        borderRadius: '8px',
                        padding: '20px',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        background: '#f8f9fa',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#667eea';
                        e.currentTarget.style.background = '#f0f2ff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#e0e0e0';
                        e.currentTarget.style.background = '#f8f9fa';
                      }}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        id="resume"
                        name="resume"
                        accept=".pdf"
                        onChange={handleFileChange}
                        required
                        style={{ display: 'none' }}
                      />
                      <div style={{ fontSize: '24px', marginBottom: '8px' }}>📄</div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#1a1a1a' }}>
                        {resumeFileName || 'Click or drag your PDF resume'}
                      </div>
                      <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                        Max 5MB, PDF only
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Provider Fields */}
              {formData.role === 'provider' && (
                <>
                  <div className="form-group-new">
                    <label htmlFor="companyName">Company Name *</label>
                    <div className="input-wrapper">
                      <span className="input-icon">🏢</span>
                      <input
                        type="text"
                        id="companyName"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="Acme Corporation"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="companyEmail">Company Email *</label>
                    <div className="input-wrapper">
                      <span className="input-icon">📧</span>
                      <input
                        type="email"
                        id="companyEmail"
                        name="companyEmail"
                        value={formData.companyEmail}
                        onChange={handleChange}
                        placeholder="hello@company.com"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="companyPhone">Company Phone *</label>
                    <div className="input-wrapper">
                      <span className="input-icon">📱</span>
                      <input
                        type="tel"
                        id="companyPhone"
                        name="companyPhone"
                        value={formData.companyPhone}
                        onChange={handleChange}
                        placeholder="+1 (555) 000-0000"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="companyType">Industry/Type *</label>
                    <div className="input-wrapper">
                      <span className="input-icon">🏭</span>
                      <input
                        type="text"
                        id="companyType"
                        name="companyType"
                        value={formData.companyType}
                        onChange={handleChange}
                        placeholder="Technology, Finance, Healthcare"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="companyLocation">Company Location *</label>
                    <div className="input-wrapper">
                      <span className="input-icon">📍</span>
                      <input
                        type="text"
                        id="companyLocation"
                        name="companyLocation"
                        value={formData.companyLocation}
                        onChange={handleChange}
                        placeholder="City, Country"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="companySize">Company Size</label>
                    <div className="input-wrapper">
                      <span className="input-icon">👥</span>
                      <select
                        id="companySize"
                        name="companySize"
                        value={formData.companySize}
                        onChange={handleChange}
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          padding: '12px 0',
                          fontSize: '14px',
                          background: 'none',
                          fontFamily: 'inherit',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="">Select company size</option>
                        <option value="1-10">1-10 employees</option>
                        <option value="11-50">11-50 employees</option>
                        <option value="51-200">51-200 employees</option>
                        <option value="201-500">201-500 employees</option>
                        <option value="500+">500+ employees</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="companyWebsite">Website</label>
                    <div className="input-wrapper">
                      <span className="input-icon">🌐</span>
                      <input
                        type="url"
                        id="companyWebsite"
                        name="companyWebsite"
                        value={formData.companyWebsite}
                        onChange={handleChange}
                        placeholder="https://example.com"
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="companyDescription">Company Description</label>
                    <div className="input-wrapper" style={{alignItems: 'flex-start', paddingTop: '12px'}}>
                      <span className="input-icon">📝</span>
                      <textarea
                        id="companyDescription"
                        name="companyDescription"
                        value={formData.companyDescription}
                        onChange={handleChange}
                        placeholder="Tell us about your company..."
                        rows="4"
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          padding: '8px 0',
                          fontSize: '14px',
                          background: 'none',
                          fontFamily: 'inherit',
                          resize: 'vertical',
                        }}
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="taxId">Tax ID/Business Registration *</label>
                    <div className="input-wrapper">
                      <span className="input-icon">🔢</span>
                      <input
                        type="text"
                        id="taxId"
                        name="taxId"
                        value={formData.taxId}
                        onChange={handleChange}
                        placeholder="123-45-6789"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group-new">
                    <label htmlFor="businessLicense">Business License Number</label>
                    <div className="input-wrapper">
                      <span className="input-icon">📄</span>
                      <input
                        type="text"
                        id="businessLicense"
                        name="businessLicense"
                        value={formData.businessLicense}
                        onChange={handleChange}
                        placeholder="BL-1234567890"
                      />
                    </div>
                  </div>
                  <div className="form-group-new">
                    <label htmlFor="companyDocs">Company Verification Documents (PDF)</label>
                    <div className="input-wrapper" style={{alignItems: 'center'}}>
                      <span className="input-icon">🗂️</span>
                      <input
                        type="file"
                        id="companyDocs"
                        name="companyDocs"
                        accept="application/pdf"
                        multiple
                        onChange={handleCompanyDocsChange}
                      />
                    </div>
                    <small style={{ color: '#777' }}>Optional — upload PDFs (max 5MB each) like licenses or tax docs.</small>
                  </div>
                </>
              )}

              <button type="submit" disabled={loading} className="auth-button">
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <div className="auth-divider">or</div>

            <div className="auth-footer">
              <p>Already have an account? <Link to="/login" className="auth-link-new">Sign in</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
