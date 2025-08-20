// client/src/components/Payment/PaymentFailure.jsx

import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { paymentService } from '../../services/paymentService';

const PaymentFailure = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const paymentId = searchParams.get('payment_id');
    const errorReason = searchParams.get('error');

    if (errorReason) {
      setError(decodeURIComponent(errorReason));
    }

    if (paymentId) {
      fetchPaymentDetails(paymentId);
    } else {
      setLoading(false);
    }
  }, [searchParams]);

  const fetchPaymentDetails = async (paymentId) => {
    try {
      const response = await paymentService.getPaymentStatus(paymentId);
      setPaymentDetails(response);
    } catch (error) {
      console.error('Error fetching payment details:', error);
      setError('Failed to fetch payment details');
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFailureReason = () => {
    if (error) return error;
    if (paymentDetails?.error) return paymentDetails.error;
    return 'Payment was not completed successfully';
  };

  const retryPayment = () => {
    // Navigate back to warehouse details or booking page
    const warehouseId = searchParams.get('warehouse_id');
    if (warehouseId) {
      navigate(`/warehouse-details/${warehouseId}`);
    } else {
      navigate('/WarehouseSolution');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          {/* Failure Icon */}
          <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-red-100 mb-6">
            <svg className="h-12 w-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 48 48">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              <circle cx={24} cy={24} r={20} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
            </svg>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Payment Failed
          </h1>
          
          <p className="text-lg text-gray-600 mb-8">
            Your payment could not be processed
          </p>
        </div>

        {/* Error Details Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Transaction Details
          </h2>

          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Status</span>
              <span className="inline-flex px-2 py-1 text-sm font-semibold rounded-full bg-red-100 text-red-800">
                Failed
              </span>
            </div>

            <div className="py-2 border-b border-gray-200">
              <span className="text-gray-600 block mb-1">Reason</span>
              <span className="font-medium text-red-600">
                {getFailureReason()}
              </span>
            </div>

            {paymentDetails && (
              <>
                {paymentDetails.payment_details?.razorpay_order_id && (
                  <div className="flex justify-between items-center py-2 border-b border-gray-200">
                    <span className="text-gray-600">Order ID</span>
                    <span className="font-medium text-gray-900">
                      {paymentDetails.payment_details.razorpay_order_id}
                    </span>
                  </div>
                )}

                {paymentDetails.payment_details?.amount && (
                  <div className="flex justify-between items-center py-2 border-b border-gray-200">
                    <span className="text-gray-600">Amount</span>
                    <span className="font-bold text-gray-900">
                      {formatPrice(paymentDetails.payment_details.amount)}
                    </span>
                  </div>
                )}

                {paymentDetails.payment_details?.created_at && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600">Attempted On</span>
                    <span className="font-medium text-gray-900">
                      {formatDate(paymentDetails.payment_details.created_at)}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Common Reasons Section */}
        <div className="bg-yellow-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-yellow-900 mb-3">Common Reasons for Failure</h3>
          <ul className="space-y-2 text-yellow-800 text-sm">
            <li className="flex items-start">
              <span className="mr-2">💳</span>
              <span>Insufficient funds in your account</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">🔒</span>
              <span>Card blocked by bank for online transactions</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">📱</span>
              <span>OTP verification failed or expired</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">🌐</span>
              <span>Network connectivity issues</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">⏰</span>
              <span>Transaction timeout</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={retryPayment}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-semibold hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
          
          <button
            onClick={() => navigate('/user/bookings')}
            className="w-full bg-gray-200 text-gray-800 py-3 px-4 rounded-md font-semibold hover:bg-gray-300 transition-colors"
          >
            View My Bookings
          </button>
          
          <button
            onClick={() => navigate('/WarehouseSolution')}
            className="w-full bg-gray-200 text-gray-800 py-3 px-4 rounded-md font-semibold hover:bg-gray-300 transition-colors"
          >
            Browse Other Warehouses
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="w-full text-blue-600 py-2 px-4 font-medium hover:text-blue-800 transition-colors"
          >
            Back to Home
          </button>
        </div>

        {/* Support Information */}
        <div className="text-center text-sm text-gray-500">
          <p>Still having trouble? Contact our support team</p>
          <p className="mt-1">
            <a href="mailto:support@warehousebooking.com" className="text-blue-600 hover:text-blue-800">
              support@warehousebooking.com
            </a>
            {' | '}
            <a href="tel:+919876543210" className="text-blue-600 hover:text-blue-800">
              +91 98765 43210
            </a>
          </p>
        </div>

        {/* Disclaimer */}
        <div className="bg-gray-100 rounded-lg p-4 text-xs text-gray-600 text-center">
          <p>
            No amount has been deducted from your account. If you see any charges, 
            they will be automatically refunded within 5-7 business days.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailure;