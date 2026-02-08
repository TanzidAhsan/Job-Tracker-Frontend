import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { authAPI } from '../api/auth.api';
import '../styles/profile.css';

const ApplicantProfile = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    experience: '',
    bio: '',
    skills: '',
  });
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [storedResumeName, setStoredResumeName] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
        experience: user.experience || '',
        bio: user.bio || '',
        skills: user.skills?.join(', ') || '',
      });
      
      // Load stored resume filename if it exists
      if (user.resumeFile && user.resumeFile.filename) {
        setStoredResumeName(user.resumeFile.filename);
      }
      
      // Load profile image if it exists
      if (user.profileImageFile || user._id) {
        loadProfileImage();
      }
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const loadProfileImage = async () => {
    try {
      const response = await authAPI.downloadProfileImage();
      const url = URL.createObjectURL(response.data);
      setProfileImagePreview(url);
    } catch (error) {
      // No profile image yet
    }
  };

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        addNotification('Please upload an image file', 'error');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        addNotification('Image must be less than 5MB', 'error');
        return;
      }
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setResumeFile(file);
    } else {
      addNotification('Please upload a PDF file', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Build multipart form including optional profile image and resume
      const form = new FormData();
      if (profileImage) {
        form.append('profileImage', profileImage);
      }
      form.append('name', formData.name || '');
      form.append('phone', formData.phone || '');
      form.append('location', formData.location || '');
      form.append('experience', formData.experience || '');
      form.append('bio', formData.bio || '');
      form.append('skills', formData.skills || '');
      if (resumeFile) form.append('resume', resumeFile);

      // Use fetch to PUT multipart FormData so browser sets correct multipart boundary
      const token = localStorage.getItem('token');
      const base = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${base}/auth/profile`, {
        method: 'PUT',
        headers,
        body: form,
      });

      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        // Update stored resume name if a new resume was uploaded
        if (resumeFile && data.user.resumeFile && data.user.resumeFile.filename) {
          setStoredResumeName(data.user.resumeFile.filename);
        }
        addNotification('Profile updated successfully!', 'success');
        setProfileImage(null);
        setResumeFile(null);
      } else {
        throw new Error(data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      addNotification(error.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <h1>Your Profile</h1>
          <button onClick={() => navigate(-1)} className="back-btn">
            ← Back
          </button>
        </div>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-section">
            <h2>Profile Picture</h2>
            <div className="profile-image-section">
              <div className="profile-image-preview">
                {profileImagePreview ? (
                  <img src={profileImagePreview} alt="Profile" className="preview-image" />
                ) : (
                  <div className="image-placeholder">
                    <span>📸</span>
                    <p>No profile image yet</p>
                  </div>
                )}
              </div>
              <div className="file-upload-box">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfileImageChange}
                  id="profile-image-upload"
                />
                <label htmlFor="profile-image-upload" className="file-label">
                  📷 Upload Profile Picture (jpg, png, gif - max 5MB)
                </label>
                {profileImage && <p className="file-name">✓ {profileImage.name}</p>}
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Personal Information</h2>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={formData.email} disabled />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="City, Country"
                />
              </div>
              <div className="form-group">
                <label>Years of Experience</label>
                <input
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  min="0"
                  max="60"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell us about yourself..."
                rows="4"
              />
            </div>

            <div className="form-group">
              <label>Skills (comma-separated)</label>
              <input
                type="text"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="React, Node.js, MongoDB..."
              />
            </div>
          </div>

          <div className="form-section">
            <h2>Resume</h2>
            
            {/* Currently Stored Resume */}
            {storedResumeName && (
              <div className="resume-info-box">
                <div className="resume-stored">
                  <p className="resume-label">📌 Currently Stored Resume:</p>
                  <p className="resume-file-name">✓ {storedResumeName}</p>
                </div>
              </div>
            )}

            {!storedResumeName && (
              <div className="resume-info-box">
                <p className="resume-label">📌 No resume uploaded yet</p>
              </div>
            )}

            {/* Upload New Resume */}
            <div className="file-upload-box">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                id="resume-upload"
              />
              <label htmlFor="resume-upload" className="file-label">
                📄 Upload your resume (PDF only, max 5MB)
              </label>
              
              {resumeFile && (
                <div className="new-file-section">
                  <p className="new-file-indicator">🆕 New Resume Selected:</p>
                  <p className="file-name">✓ {resumeFile.name}</p>
                </div>
              )}
            </div>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ApplicantProfile;
