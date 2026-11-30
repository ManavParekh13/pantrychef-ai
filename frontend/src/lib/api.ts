import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject JWT token from localStorage if present
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('pantrychef_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Also include demo fallback header
    const userJson = localStorage.getItem('pantrychef_user');
    if (userJson) {
      try {
        const user = JSON.parse(userJson);
        if (user.id) {
          config.headers['x-demo-user-id'] = user.id;
        }
      } catch (e) {}
    }
  }
  return config;
});

export default api;
