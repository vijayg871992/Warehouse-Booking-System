// client/src/services/bookingService.js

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

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    return Promise.reject(error);
  }
);

export const bookingService = {
  async createBooking(bookingData) {
    const response = await api.post(API_ENDPOINTS.BOOKINGS.BASE, {
      warehouse_id: bookingData.warehouse_id,
      start_date: bookingData.start_date,
      end_date: bookingData.end_date,
      total_amount: bookingData.total_amount,
      guest_name: bookingData.guest_name,
      guest_email: bookingData.guest_email,
      guest_phone: bookingData.guest_phone,
    });
    return response;
  },

  async getBookings() {
    const response = await api.get(`${API_ENDPOINTS.BOOKINGS.BASE}?limit=10`);
    return response;
  },

  async getBookingById(id) {
    const response = await api.get(API_ENDPOINTS.BOOKINGS.BY_ID(id));
    return response;
  },

  async updateBookingStatus(id, status) {
    const response = await api.put(API_ENDPOINTS.BOOKINGS.UPDATE_STATUS(id), {
      status,
    });
    return response;
  },

  async checkAvailability(warehouseId, startDate, endDate) {
    const response = await api.post(API_ENDPOINTS.BOOKINGS.CHECK_AVAILABILITY, {
      warehouse_id: warehouseId,
      start_date: startDate,
      end_date: endDate,
    });
    return response;
  },

  async cancelBooking(id) {
    const response = await api.put(API_ENDPOINTS.BOOKINGS.UPDATE_STATUS(id), {
      status: 'cancelled',
    });
    return response;
  },

  async confirmBooking(id) {
    const response = await api.put(API_ENDPOINTS.BOOKINGS.UPDATE_STATUS(id), {
      status: 'confirmed',
    });
    return response;
  },

  async getUserBookings() {
    const response = await api.get(API_ENDPOINTS.BOOKINGS.BASE);
    return response;
  },

  async getBookingHistory() {
    const response = await api.get(`${API_ENDPOINTS.BOOKINGS.BASE}?status=completed`);
    return response;
  },

  async getPendingBookings() {
    const response = await api.get(`${API_ENDPOINTS.BOOKINGS.BASE}?status=pending`);
    return response;
  },

  async getActiveBookings() {
    const response = await api.get(`${API_ENDPOINTS.BOOKINGS.BASE}?status=confirmed`);
    return response;
  },

  // Calculate total amount based on dates and price
  calculateTotalAmount(pricePerDay, startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = end.getTime() - start.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysDiff * pricePerDay;
  },

  // Validate booking dates
  validateBookingDates(startDate, endDate) {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start < now) {
      throw new Error('Start date cannot be in the past');
    }

    if (end <= start) {
      throw new Error('End date must be after start date');
    }

    return true;
  },

  async deleteBooking(id) {
    const response = await api.delete(`${API_ENDPOINTS.BOOKINGS.BASE}/${id}`);
    return response;
  },

  async updateBooking(id, data) {
    const response = await api.put(`${API_ENDPOINTS.BOOKINGS.BASE}/${id}`, data);
    return response;
  },
};