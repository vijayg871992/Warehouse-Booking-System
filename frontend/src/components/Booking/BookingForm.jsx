// client/src/components/Booking/BookingForm.jsx

import React, { useState } from 'react';
import { bookingService } from '../../services/bookingService';
import { paymentService } from '../../services/paymentService';
import { useAuth } from '../../context/AuthContext';

const BookingForm = ({ warehouse, onClose, onSuccess }) => {
  const { user, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    // Guest user fields
    guest_name: '',
    guest_email: '',
    guest_phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalAmount, setTotalAmount] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (name === 'start_date' || name === 'end_date') {
      calculateTotal(
        name === 'start_date' ? value : formData.start_date,
        name === 'end_date' ? value : formData.end_date
      );
    }
    
    if (error) setError('');
  };

  const calculateTotal = (startDate, endDate) => {
    if (startDate && endDate) {
      try {
        const total = bookingService.calculateTotalAmount(
          warehouse.price_per_day,
          startDate,
          endDate
        );
        setTotalAmount(total);
      } catch (error) {
        setTotalAmount(0);
      }
    } else {
      setTotalAmount(0);
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate dates
      bookingService.validateBookingDates(formData.start_date, formData.end_date);


      // Create booking
      const bookingData = {
        warehouse_id: warehouse.id,
        start_date: formData.start_date,
        end_date: formData.end_date,
        total_amount: totalAmount,
        // Include guest information if not authenticated
        ...(isAuthenticated ? {} : {
          guest_name: formData.guest_name,
          guest_email: formData.guest_email,
          guest_phone: formData.guest_phone,
        }),
      };

      const bookingResponse = await bookingService.createBooking(bookingData);
      const booking = bookingResponse.booking;

      // Load Razorpay SDK
      await paymentService.loadRazorpaySDK();

      // Process payment
      const paymentResult = await paymentService.processPayment(
        booking.id,
        totalAmount,
        isAuthenticated ? {
          name: user.name,
          email: user.email,
          phone: user.phone,
        } : {
          name: formData.guest_name,
          email: formData.guest_email,
          phone: formData.guest_phone,
        }
      );

      if (paymentResult.success) {
        onSuccess(paymentResult.booking);
      } else {
        throw new Error(paymentResult.error);
      }
    } catch (error) {
      // Don't log user cancellations as errors
      if (error.message === 'Payment cancelled by user') {
        console.log('Payment was cancelled by user');
        setError('Payment cancelled. You can try booking again.');
        return;
      }
      
      console.error('Booking creation error:', error);
      
      // Handle validation errors from backend
      if (error.response?.status === 400 && error.response?.data?.errors) {
        const validationErrors = error.response.data.errors.map(err => err.msg).join(', ');
        setError(`Validation error: ${validationErrors}`);
      } else {
        setError(error.response?.data?.message || error.message || 'Failed to create booking');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  };

  const getDaysBetween = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = end.getTime() - start.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Book Warehouse</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-xl font-bold"
            >
              ×
            </button>
          </div>

          {/* Warehouse Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900">{warehouse.name}</h3>
            <p className="text-sm text-gray-600">{warehouse.location}</p>
            <p className="text-lg font-bold text-green-600 mt-2">
              {formatPrice(warehouse.price_per_day)}/day
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date *
                </label>
                <input
                  type="date"
                  id="start_date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  min={getTodayDate()}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="end_date" className="block text-sm font-medium text-gray-700 mb-2">
                  End Date *
                </label>
                <input
                  type="date"
                  id="end_date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  min={formData.start_date || getTodayDate()}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>


            {/* Booking Summary */}
            {totalAmount > 0 && (
              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Booking Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span>{getDaysBetween(formData.start_date, formData.end_date)} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rate per day:</span>
                    <span>{formatPrice(warehouse.price_per_day)}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-semibold">
                    <span>Total Amount:</span>
                    <span className="text-lg text-blue-600">{formatPrice(totalAmount)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Contact Information */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-gray-900 mb-4">Contact Information</h4>
              
              {isAuthenticated ? (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Name:</span>
                    <span>{user?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Email:</span>
                    <span>{user?.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phone:</span>
                    <span>{user?.phone}</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="guest_name" className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="guest_name"
                      name="guest_name"
                      value={formData.guest_name}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter your full name"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="guest_email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="guest_email"
                      name="guest_email"
                      value={formData.guest_email}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter your email address"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="guest_phone" className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      id="guest_phone"
                      name="guest_phone"
                      value={formData.guest_phone}
                      onChange={(e) => {
                        // Only allow digits and limit to 10 characters
                        const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setFormData(prev => ({ ...prev, guest_phone: value }));
                        if (error) setError('');
                      }}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter 10-digit phone number"
                      maxLength="10"
                      pattern="\d{10}"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || totalAmount === 0 || (!isAuthenticated && (!formData.guest_name || !formData.guest_email || !formData.guest_phone))}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading 
                  ? 'Processing...' 
                  : `Proceed to Payment ${totalAmount > 0 ? formatPrice(totalAmount) : ''}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;