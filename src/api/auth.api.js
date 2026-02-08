import api from './api';

// Authentication APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  downloadResume: () => api.get('/auth/me/resume', { responseType: 'blob' }),
  downloadProfileImage: () => api.get('/auth/me/profile-image', { responseType: 'blob' }),
  uploadProfileImage: (data) => api.post('/auth/me/profile-image', data),
};

// Application APIs
export const applicationAPI = {
  createApplication: (data) => api.post('/applications', data),
  getUserApplications: (params) => api.get('/applications', { params }),
  getApplicationById: (id) => api.get(`/applications/${id}`),
  downloadApplicationResume: (appId) =>
    api.get(`/applications/${appId}/resume`, { responseType: 'blob' }),
  updateApplicationStatus: (id, data) =>
    api.put(`/applications/${id}/status`, data),
  deleteApplication: (id) => api.delete(`/applications/${id}`),
  getUserStats: () => api.get('/applications/stats/user'),
};

// Job APIs
export const jobAPI = {
  getAllJobs: (params) => api.get('/jobs', { params }),
  getJobById: (id) => api.get(`/jobs/${id}`),
  createJob: (data) => api.post('/jobs', data),
  getProviderJobs: (params) => api.get('/jobs/provider/jobs', { params }),
  updateJob: (id, data) => api.put(`/jobs/${id}`, data),
  deleteJob: (id) => api.delete(`/jobs/${id}`),
};

// Provider APIs
export const providerAPI = {
  createProfile: (data) => api.post('/provider/profile', data),
  getProfile: () => api.get('/provider/profile'),
  updateProfile: (data) => api.put('/provider/profile', data),
  resubmit: () => api.post('/provider/profile/resubmit'),
  deleteDoc: (docId) => api.delete(`/provider/profile/docs/${docId}`),
  getApplicants: (params) => api.get('/provider/applicants', { params }),
  getStats: () => api.get('/provider/stats'),
};

// Notification APIs
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read/all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
  getUnreadCount: () => api.get('/notifications/unread/count'),
};

// Complaint APIs
export const complaintAPI = {
  createComplaint: (data) => api.post('/complaints', data),
  getUserComplaints: (params) => api.get('/complaints/my-complaints', { params }),
};

// Admin APIs
export const adminAPI = {
  getAllUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (userId) => api.put(`/admin/users/${userId}/status`),
  getPlatformStats: () => api.get('/admin/stats'),
  getAllProviders: (params) => api.get('/admin/providers', { params }),
  verifyProvider: (providerId, data) =>
    api.put(`/admin/providers/${providerId}/verify`, data),
  getProviderById: (providerId) => api.get(`/admin/providers/${providerId}`),
  downloadProviderDoc: (providerId, docId) => api.get(`/admin/providers/${providerId}/docs/${docId}`, { responseType: 'blob' }),
  getAllJobs: (params) => api.get('/admin/jobs', { params }),
  deactivateJob: (jobId) => api.put(`/admin/jobs/${jobId}/deactivate`),
  getAllComplaints: (params) => api.get('/complaints/admin/all', { params }),
  reviewComplaint: (id, data) =>
    api.put(`/complaints/admin/${id}/review`, data),
};
