// client/src/components/Payment/PaymentSuccess.jsx

import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { paymentService } from '../../services/paymentService';

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const paymentId = searchParams.get('payment_id');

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          {/* Success Icon */}
          <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-green-100 mb-6">
            <svg className="h-12 w-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 48 48">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
              <circle cx={24} cy={24} r={20} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
            </svg>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Payment Successful!
          </h1>
          
          <p className="text-lg text-gray-600 mb-8">
            Your warehouse booking has been confirmed
          </p>
        </div>

        {/* Payment Details Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Booking Confirmation
          </h2>

          {paymentDetails ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-600">Payment ID</span>
                <span className="font-medium text-gray-900">
                  {paymentDetails.payment_details?.razorpay_payment_id || 'N/A'}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-600">Order ID</span>
                <span className="font-medium text-gray-900">
                  {paymentDetails.payment_details?.razorpay_order_id || 'N/A'}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-600">Amount Paid</span>
                <span className="font-bold text-green-600 text-lg">
                  {paymentDetails.payment_details?.amount 
                    ? formatPrice(paymentDetails.payment_details.amount) 
                    : 'N/A'}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-600">Payment Date</span>
                <span className="font-medium text-gray-900">
                  {paymentDetails.payment_details?.created_at 
                    ? formatDate(paymentDetails.payment_details.created_at)
                    : 'N/A'}
                </span>
              </div>

              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Status</span>
                <span className="inline-flex px-2 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">
                  {paymentDetails.status?.charAt(0).toUpperCase() + paymentDetails.status?.slice(1) || 'Success'}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="text-green-600 text-4xl mb-2">✅</div>
              <p className="text-gray-600">Payment confirmed successfully!</p>
            </div>
          )}
        </div>

        {/* What's Next Section */}
        <div className="bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">What's Next?</h3>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-start">
              <span className="mr-2">📧</span>
              <span>You'll receive a confirmation email shortly</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">📱</span>
              <span>The warehouse owner will contact you soon</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">📋</span>
              <span>Check your bookings page for details</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => navigate('/user/bookings')}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-semibold hover:bg-blue-700 transition-colors"
          >
            View My Bookings
          </button>
          
          <button
            onClick={() => navigate('/WarehouseSolution')}
            className="w-full bg-gray-200 text-gray-800 py-3 px-4 rounded-md font-semibold hover:bg-gray-300 transition-colors"
          >
            Browse More Warehouses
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
          <p>Need help? Contact our support team</p>
          <p className="mt-1">
            <a href="mailto:support@warehousebooking.com" className="text-blue-600 hover:text-blue-800">
              support@warehousebooking.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;