import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationAPI, authAPI } from '../api/auth.api';
import Logo from './Logo';
import '../styles/navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
    // clear avatar when logged out
    setAvatarUrl(null);
  }, [user]);

  useEffect(() => {
    let mounted = true;
    let objectUrl = null;

    const fetchProfileImage = async () => {
      if (!user) return setAvatarUrl(null);
      // Prefer explicit profilePhoto URL if present
      if (user.profilePhoto) {
        setAvatarUrl(user.profilePhoto);
        return;
      }

      try {
        const response = await authAPI.downloadProfileImage();
        const blob = response.data;
        objectUrl = URL.createObjectURL(blob);
        if (mounted) setAvatarUrl(objectUrl);
      } catch (err) {
        if (mounted) setAvatarUrl(null);
      }
    };

    fetchProfileImage();

    return () => {
      mounted = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationAPI.getUnreadCount();
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) return [];

    const commonLinks = [{ label: 'Notifications', path: '/notifications', icon: '🔔' }];

    if (user.role === 'applicant') {
      return [
        { label: 'Dashboard', path: '/dashboard', icon: '📊' },
        { label: 'Browse Jobs', path: '/jobs', icon: '💼' },
        { label: 'Generate CV', path: '/generate-cv', icon: '📄' },
        { label: 'Help', path: '/help', icon: '❓' },
        ...commonLinks,
      ];
    }

    if (user.role === 'provider') {
      return [
        { label: 'Dashboard', path: '/provider-dashboard', icon: '📊' },
        { label: 'Help', path: '/help', icon: '❓' },
        ...commonLinks,
      ];
    }

    if (user.role === 'admin') {
      return [{ label: 'Admin Panel', path: '/admin-dashboard', icon: '⚙️' }, ...commonLinks];
    }

    return commonLinks;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <Logo size="small" showText={true} variant="light" />
        </Link>

        <div className="navbar-menu">
          {getNavLinks().map((link) => (
            <Link key={link.path} to={link.path} className="nav-link">
              {link.icon} {link.label}
              {link.path === '/notifications' && unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </Link>
          ))}
        </div>

        <div className="navbar-end">
          <div className="user-dropdown">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="user-button compact"
              aria-haspopup="true"
              aria-expanded={showDropdown}
            >
              <span className="user-avatar" aria-hidden="true">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={user?.name || 'User'} />
                ) : (
                  (user?.name || 'U')
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()
                )}
              </span>
              <span className="user-name">{user?.name}</span>
            </button>
            {showDropdown && (
              <div className="dropdown-menu">
                {user?.role !== 'admin' && (
                  <Link to="/profile" className="dropdown-item">
                    My Profile
                  </Link>
                )}
                <button onClick={handleLogout} className="dropdown-item logout">
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
