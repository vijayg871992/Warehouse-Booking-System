// src/context/AuthContext.jsx

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    initializeAuth();
    handleOAuthCallback();
  }, []);

  const initializeAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
          setIsAuthenticated(true);
        } catch (userError) {
          // If token exists but getCurrentUser fails, token is invalid
          console.error('Token validation failed:', userError);
          localStorage.removeItem('token');
          setUser(null);
          setIsAuthenticated(false);
        }
      }
    } catch (error) {
      console.error('Auth initialization failed:', error);
      localStorage.removeItem('token');
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      const { user: userData, token } = response;
      
      localStorage.setItem('token', token);
      setUser(userData);
      setIsAuthenticated(true);
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Login failed:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authService.register(userData);
      const { user: newUser, token } = response;
      
      localStorage.setItem('token', token);
      setUser(newUser);
      setIsAuthenticated(true);
      
      return { success: true, user: newUser };
    } catch (error) {
      console.error('Registration failed:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const logout = async () => {
    try {
      // Try to call logout endpoint, but continue even if it fails
      await authService.logout();
    } catch (error) {
      console.error('Logout error (server-side):', error);
      // Don't throw - we'll clean up locally regardless
    } finally {
      // Always clean up local state
      localStorage.removeItem('token');
      setUser(null);
      setIsAuthenticated(false);
      
      // Redirect to home page if currently on protected route
      if (window.location.pathname.startsWith('/user/')) {
        window.location.href = '/';
      }
    }
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  const handleOAuthCallback = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const hash = window.location.hash;
    
    // Check for OAuth success in URL parameters or hash
    let token = urlParams.get('token');
    let userParam = urlParams.get('user');
    let error = urlParams.get('message');
    
    // Also check in hash (in case of hash routing)
    if (!token && hash.includes('?')) {
      const hashParams = new URLSearchParams(hash.split('?')[1]);
      token = hashParams.get('token');
      userParam = hashParams.get('user');
      error = hashParams.get('message');
    }
    
    if (token && userParam) {
      try {
        const userData = JSON.parse(decodeURIComponent(userParam));
        localStorage.setItem('token', token);
        setUser(userData);
        setIsAuthenticated(true);
        
        // Clean up URL and redirect to dashboard
        window.history.replaceState({}, document.title, '/warehouse-booking/user/dashboard');
      } catch (parseError) {
        console.error('Error parsing OAuth user data:', parseError);
      }
    } else if (error) {
      console.error('OAuth error:', error);
      // Could show error message to user here
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;