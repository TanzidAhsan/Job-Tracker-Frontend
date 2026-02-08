import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('API Request:', {
      url: config.url,
      method: config.method,
      hasToken: !!token,
      responseType: config.responseType || 'json'
    });
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error Response:', {
      status: error.response?.status,
      message: error.response?.data?.message,
      url: error.config?.url
    });
    
    if (error.response) {
      // Server responded with an error status
      return Promise.reject(error);
    } else if (error.request) {
      // Request made but no response received
      const err = new Error('No response from server');
      err.response = { data: { message: 'Server is not responding. Please make sure the backend is running.' } };
      return Promise.reject(err);
    } else {
      // Error in request setup
      return Promise.reject(error);
    }
  }
);

export default api;

