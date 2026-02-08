import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Toast from './components/Toast';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AddApplication from './pages/AddApplication';
import CreateJob from './pages/CreateJob';
import ApplicantProfile from './pages/ApplicantProfile';
import ProviderProfile from './pages/ProviderProfile';
import JobListings from './pages/JobListings';
import Notifications from './pages/Notifications';
import Complaints from './pages/Complaints';
import JobDetail from './pages/JobDetail';
import ApplicantDetail from './pages/ApplicantDetail';
import CVGenerator from './pages/CVGenerator';

import './index.css';

const AppRoutes = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <>
      {isAuthenticated && <Navbar />}
      <Routes>
      {/* Home/Landing Route */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            user?.role === 'applicant' ? (
              <Navigate to="/dashboard" />
            ) : user?.role === 'provider' ? (
              <Navigate to="/provider-dashboard" />
            ) : user?.role === 'admin' ? (
              <Navigate to="/admin-dashboard" />
            ) : (
              <Navigate to="/login" />
            )
          ) : (
            <Landing />
          )
        }
      />

      {/* Public routes */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/" /> : <Register />}
      />

      {/* Applicant routes */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            {user?.role === 'applicant' ? <Dashboard /> : <Navigate to="/" />}
          </PrivateRoute>
        }
      />

      <Route
        path="/jobs"
        element={
          <PrivateRoute>
            {user?.role === 'applicant' ? (
              <JobListings />
            ) : (
              <Navigate to="/" />
            )}
          </PrivateRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <PrivateRoute>
            {user?.role === 'applicant' ? (
              <ApplicantProfile />
            ) : user?.role === 'provider' ? (
              <ProviderProfile />
            ) : (
              <Navigate to="/" />
            )}
          </PrivateRoute>
        }
      />

      <Route
        path="/add-application"
        element={
          <PrivateRoute>
            {user?.role === 'applicant' ? (
              <AddApplication />
            ) : (
              <Navigate to="/" />
            )}
          </PrivateRoute>
        }
      />

      <Route
        path="/generate-cv"
        element={
          <PrivateRoute>
            {user?.role === 'applicant' ? (
              <CVGenerator />
            ) : (
              <Navigate to="/" />
            )}
          </PrivateRoute>
        }
      />

      {/* Provider routes */}
      <Route
        path="/provider-dashboard"
        element={
          <PrivateRoute>
            {user?.role === 'provider' ? (
              <ProviderDashboard />
            ) : (
              <Navigate to="/" />
            )}
          </PrivateRoute>
        }
      />

      <Route
        path="/create-job"
        element={
          <PrivateRoute>
            {user?.role === 'provider' ? (
              <CreateJob />
            ) : (
              <Navigate to="/" />
            )}
          </PrivateRoute>
        }
      />

      <Route
        path="/job/:id"
        element={
          <PrivateRoute>
            {user?.role === 'provider' ? (
              <JobDetail />
            ) : (
              <Navigate to="/" />
            )}
          </PrivateRoute>
        }
      />

      <Route
        path="/applicant/:id"
        element={
          <PrivateRoute>
            {user?.role === 'provider' ? (
              <ApplicantDetail />
            ) : (
              <Navigate to="/" />
            )}
          </PrivateRoute>
        }
      />

      {/* Admin routes */}
      <Route
        path="/admin-dashboard"
        element={
          <PrivateRoute>
            {user?.role === 'admin' ? (
              <AdminDashboard />
            ) : (
              <Navigate to="/" />
            )}
          </PrivateRoute>
        }
      />

      {/* Common routes (all authenticated users) */}
      <Route
        path="/notifications"
        element={
          <PrivateRoute>
            <Notifications />
          </PrivateRoute>
        }
      />

      <Route
        path="/help"
        element={
          <PrivateRoute>
            <Complaints />
          </PrivateRoute>
        }
      />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
    </>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <Toast />
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
