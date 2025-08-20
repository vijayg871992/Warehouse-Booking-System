// client/src/services/paymentService.js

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

export const paymentService = {
  async createPaymentOrder(bookingId, amount) {
    const response = await api.post(API_ENDPOINTS.PAYMENTS.CREATE_ORDER, {
      booking_id: bookingId,
      amount: amount,
    });
    return response;
  },

  async verifyPayment(paymentData) {
    const response = await api.post(API_ENDPOINTS.PAYMENTS.VERIFY, {
      razorpay_order_id: paymentData.razorpay_order_id,
      razorpay_payment_id: paymentData.razorpay_payment_id,
      razorpay_signature: paymentData.razorpay_signature,
    });
    return response;
  },

  async getPaymentStatus(paymentId) {
    const response = await api.get(API_ENDPOINTS.PAYMENTS.STATUS(paymentId));
    return response;
  },

  async handlePaymentCancellation(orderId) {
    const response = await api.post('/payments/cancel', {
      razorpay_order_id: orderId,
    });
    return response;
  },

  // Initialize Razorpay payment
  async initiateRazorpayPayment(orderData, userDetails) {
    return new Promise((resolve, reject) => {
      if (!window.Razorpay) {
        reject(new Error('Razorpay SDK not loaded'));
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'your_razorpay_key_id',
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'Warehouse Booking System',
        description: 'Warehouse Booking Payment',
        order_id: orderData.order_id,
        handler: async function (response) {
          try {
            const verificationResult = await paymentService.verifyPayment(response);
            resolve(verificationResult);
          } catch (error) {
            reject(error);
          }
        },
        prefill: {
          name: userDetails.name,
          email: userDetails.email,
          contact: userDetails.phone,
        },
        theme: {
          color: '#3498db',
        },
        modal: {
          ondismiss: function () {
            // Call the cancellation API when user dismisses the payment modal
            paymentService.handlePaymentCancellation(orderData.order_id)
              .catch(error => console.warn('Payment cancellation API failed (this is not critical):', error.message));
            
            // Create a custom error for payment cancellation
            const cancellationError = new Error('Payment cancelled by user');
            cancellationError.type = 'USER_CANCELLATION';
            reject(cancellationError);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    });
  },

  // Process complete payment flow
  async processPayment(bookingId, amount, userDetails) {
    try {
      // Step 1: Create payment order
      const orderData = await this.createPaymentOrder(bookingId, amount);

      // Step 2: Initiate Razorpay payment
      const paymentResult = await this.initiateRazorpayPayment(orderData, userDetails);

      return {
        success: true,
        booking: paymentResult.booking,
        message: 'Payment completed successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Payment failed',
      };
    }
  },

  // Load Razorpay SDK
  loadRazorpaySDK() {
    return new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
      document.head.appendChild(script);
    });
  },

  // Format amount for Razorpay (convert to paise)
  formatAmountForRazorpay(amount) {
    return Math.round(amount * 100);
  },

  // Format amount for display (convert from paise)
  formatAmountForDisplay(amount) {
    return amount / 100;
  },

  // Get payment method name
  getPaymentMethodName(method) {
    const methods = {
      card: 'Credit/Debit Card',
      netbanking: 'Net Banking',
      wallet: 'Wallet',
      upi: 'UPI',
      emi: 'EMI',
    };
    return methods[method] || method;
  },
};