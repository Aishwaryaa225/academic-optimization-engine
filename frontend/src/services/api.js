import axios from 'axios';

// JWT Token Management Utilities
const TokenManager = {
  clearTokens: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },
  setToken: (token) => localStorage.setItem('token', token),
  getToken: () => localStorage.getItem('token'),
  decodeToken: (token) => {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }
};

// Create axios instance
// In development: no baseURL, uses setupProxy.js to forward to localhost:5000
// In production: uses REACT_APP_API_URL env variable pointing to deployed backend
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ── Request interceptor — attach auth token ────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const isAuthEndpoint = config.url && (
      config.url.includes('/api/auth/login') ||
      config.url.includes('/api/auth/register') ||
      config.url.includes('/api/auth/refresh')
    );
    if (!isAuthEndpoint) {
      const token = TokenManager.getToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor — handle errors cleanly ───────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isAuthEndpoint =
      url.includes('/api/auth/login') ||
      url.includes('/api/auth/register') ||
      url.includes('/api/auth/refresh');

    // Network error / proxy error / backend not running
    if (!error.response) {
      // Attach a friendly message so components can display it
      error.isOffline = true;
      error.friendlyMessage = 'Cannot connect to server. Please make sure the backend is running on port 5000.';
      return Promise.reject(error);
    }

    // 401 — token expired or invalid, redirect to login
    if (error.response.status === 401 && !isAuthEndpoint) {
      TokenManager.clearTokens();
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
export { TokenManager };
