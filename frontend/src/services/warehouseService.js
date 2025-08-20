// /frontend/src/services/warehouseService.js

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

export const warehouseService = {
  async getWarehouses(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.location) params.append('location', filters.location);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.capacity) params.append('capacity', filters.capacity);
    
    // Set a high limit to get all warehouses
    params.append('limit', '100');

    const queryString = params.toString();
    const url = `${API_ENDPOINTS.WAREHOUSES.BASE}?${queryString}`;
    
    const response = await api.get(url);
    return response;
  },

  async getUserWarehouses(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.location) params.append('location', filters.location);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.capacity) params.append('capacity', filters.capacity);
    
    // Set a high limit to get all warehouses
    params.append('limit', '100');

    const queryString = params.toString();
    const url = `${API_ENDPOINTS.WAREHOUSES.MY_WAREHOUSES}?${queryString}`;
    
    const response = await api.get(url);
    return response;
  },

  async getWarehouseById(id) {
    const response = await api.get(API_ENDPOINTS.WAREHOUSES.BY_ID(id));
    return response;
  },

  async createWarehouse(warehouseData) {
    const formData = new FormData();
    
    // Append basic fields
    formData.append('name', warehouseData.name);
    formData.append('location', warehouseData.location);
    formData.append('address', warehouseData.address || '');
    formData.append('price_per_day', warehouseData.price_per_day);
    formData.append('capacity', warehouseData.capacity);
    formData.append('description', warehouseData.description || '');

    // Append images
    if (warehouseData.images && warehouseData.images.length > 0) {
      warehouseData.images.forEach((image) => {
        formData.append('images', image);
      });
    }

    const response = await api.post(API_ENDPOINTS.WAREHOUSES.BASE, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  async updateWarehouse(id, warehouseData) {
    const formData = new FormData();
    
    // Append basic fields
    formData.append('name', warehouseData.name);
    formData.append('location', warehouseData.location);
    formData.append('address', warehouseData.address || '');
    formData.append('price_per_day', warehouseData.price_per_day);
    formData.append('capacity', warehouseData.capacity);
    formData.append('description', warehouseData.description || '');

    // Send existing images that should be kept
    if (warehouseData.existingImages && warehouseData.existingImages.length > 0) {
      formData.append('existingImages', JSON.stringify(warehouseData.existingImages));
    }

    // Append new images if any
    if (warehouseData.images && warehouseData.images.length > 0) {
      warehouseData.images.forEach((image) => {
        if (image instanceof File) {
          formData.append('images', image);
        }
      });
    }

    const response = await api.put(API_ENDPOINTS.WAREHOUSES.BY_ID(id), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  async deleteWarehouse(id) {
    const response = await api.delete(API_ENDPOINTS.WAREHOUSES.BY_ID(id));
    return response;
  },

  async searchWarehouses(searchTerm) {
    const response = await api.get(`${API_ENDPOINTS.WAREHOUSES.BASE}?search=${encodeURIComponent(searchTerm)}&limit=100`);
    return response;
  },

  async getWarehousesByLocation(location) {
    const response = await api.get(`${API_ENDPOINTS.WAREHOUSES.BASE}?location=${encodeURIComponent(location)}&limit=100`);
    return response;
  },

  async getWarehousesByPriceRange(minPrice, maxPrice) {
    const response = await api.get(`${API_ENDPOINTS.WAREHOUSES.BASE}?minPrice=${minPrice}&maxPrice=${maxPrice}&limit=100`);
    return response;
  },
};