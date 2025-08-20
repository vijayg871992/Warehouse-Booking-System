// client/src/config/api.js

export const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://vijayg.dev/warehouse-booking/api' 
  : 'http://localhost:8080/api';

// Default axios configuration
export const API_CONFIG = {
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
};

// API endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  
  // Warehouse endpoints
  WAREHOUSES: {
    BASE: '/warehouses',
    MY_WAREHOUSES: '/warehouses/my',
    BY_ID: (id) => `/warehouses/${id}`,
  },
  
  // Booking endpoints
  BOOKINGS: {
    BASE: '/bookings',
    BY_ID: (id) => `/bookings/${id}`,
    UPDATE_STATUS: (id) => `/bookings/${id}/status`,
    CHECK_AVAILABILITY: '/bookings/check-availability',
  },
  
  // Payment endpoints
  PAYMENTS: {
    CREATE_ORDER: '/payments/create-order',
    VERIFY: '/payments/verify',
    STATUS: (paymentId) => `/payments/${paymentId}/status`,
    WEBHOOK: '/payments/webhook',
  },
};