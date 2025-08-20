// /frontend/src/services/authService.js

import axios from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '../config/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // Only auto-logout on 401 if it's an authentication endpoint or token is actually invalid
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      
      // Don't auto-logout if we're already on public pages or if it's just a missing/expired token on protected routes
      if (currentPath.startsWith('/user/') || error.config?.url?.includes('/me')) {
        localStorage.removeItem('token');
        // Use React Router navigation instead of window.location for better UX
        if (window.location.pathname.startsWith('/user/')) {
          window.location.href = '/';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  async login(email, password) {
    const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, {
      email,
      password,
    });
    return response;
  },

  async register(userData) {
    const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, userData);
    return response;
  },

  async logout() {
    try {
      const response = await api.post(API_ENDPOINTS.AUTH.LOGOUT);
      return response;
    } catch (error) {
      // Logout can fail if token is invalid, but that's okay
      console.warn('Server-side logout failed:', error.message);
      return { success: true, message: 'Local logout successful' };
    }
  },

  async getCurrentUser() {
    const response = await api.get(API_ENDPOINTS.AUTH.ME);
    return response.user || response;
  },

  async updateProfile(userData) {
    const response = await api.put('/api/profile', userData);
    return response;
  },

  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  getToken() {
    return localStorage.getItem('token');
  },

  removeToken() {
    localStorage.removeItem('token');
  },
};