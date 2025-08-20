// /frontend/src/components/Auth/Login.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = ({ onClose, onSwitchToRegister }) => {
  const [formData, setFormData] = useState({
    email: 'admin@vijayg.dev', // Pre-filled admin email
  });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  const { login } = useAuth();
  const navigate = useNavigate();

  // OTP timer effect
  useEffect(() => {
    let interval;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(time => time - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
    if (successMessage) setSuccessMessage('');
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
    if (error) setError('');
  };

  // Check if email is registered admin
  const isValidAdminEmail = (email) => {
    const adminEmails = ['admin@vijayg.dev']; // You can add more admin emails here
    return adminEmails.includes(email.toLowerCase().trim());
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    
    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }

    if (!isValidAdminEmail(formData.email)) {
      setError('Not a registered admin');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      // Call backend API to send OTP
      const apiUrl = window.BACKEND_URL ? `${window.BACKEND_URL}/admin/send-otp` : '/api/admin/send-otp';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email
        }),
      });

      const result = await response.json();

      if (result.success) {
        setOtpSent(true);
        setOtpTimer(300); // 5 minutes
        setSuccessMessage('OTP sent to your email successfully');
      } else {
        setError(result.message || 'Failed to send OTP');
      }
    } catch (error) {
      setError('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (!otp.trim()) {
      setError('Please enter the OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Call backend API to verify OTP
      const apiUrl = window.BACKEND_URL ? `${window.BACKEND_URL}/admin/verify-otp` : '/api/admin/verify-otp';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          otp: otp
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Store the token
        localStorage.setItem('token', result.token);
        
        // Update auth context immediately with admin user data
        const adminUser = result.user || {
          id: 1,
          name: 'Admin',
          email: formData.email,
          role: 'admin'
        };
        
        // Since we don't have direct access to setUser, we'll use a different approach
        // Close modal first
        onClose();
        
        // Use setTimeout to allow AuthContext to initialize, then navigate
        setTimeout(() => {
          // Trigger a re-initialization of auth context
          window.location.href = '/warehouse-booking/user/dashboard';
        }, 100);
      } else {
        setError(result.message || 'Invalid OTP');
      }
    } catch (error) {
      setError('Failed to verify OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (otpTimer > 0) return;
    await handleSendOTP({ preventDefault: () => {} });
  };

  const formatTimer = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Admin Login</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold"
          >
            ×
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
            {successMessage}
          </div>
        )}

        <form onSubmit={otpSent ? handleVerifyOTP : handleSendOTP}>
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Admin Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={otpSent}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="admin@vijayg.dev"
            />
            <div className="text-xs text-gray-500 mt-1">Pre-filled with admin email</div>
          </div>

          {otpSent && (
            <div className="mb-6">
              <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                Enter OTP
              </label>
              <input
                type="text"
                id="otp"
                value={otp}
                onChange={handleOtpChange}
                required
                maxLength="6"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter 6-digit OTP"
              />
              <div className="flex justify-between items-center mt-2">
                <div className="text-sm text-gray-600">
                  {otpTimer > 0 ? (
                    <span>Resend OTP in {formatTimer(otpTimer)}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOTP}
                      disabled={loading}
                      className="text-blue-600 hover:text-blue-700 disabled:opacity-50"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading 
              ? (otpSent ? 'Verifying OTP...' : 'Sending OTP...') 
              : (otpSent ? 'Verify OTP & Login' : 'Send OTP')
            }
          </button>
        </form>

        {otpSent && (
          <button
            type="button"
            onClick={() => {
              setOtpSent(false);
              setOtp('');
              setOtpTimer(0);
              setError('');
              setSuccessMessage('');
            }}
            className="w-full mt-3 text-gray-600 hover:text-gray-700 text-sm"
          >
            ← Change Email Address
          </button>
        )}

        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <div className="text-sm text-blue-700">
            <strong>Admin Login:</strong>
            <br />• Only registered admin emails can receive OTP
            <br />• OTP is valid for 5 minutes
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;