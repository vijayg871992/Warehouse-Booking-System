// /frontend/src/components/Booking/BookingCard.jsx
import React, { useState } from 'react';
import { bookingService } from '../../services/bookingService';

const BookingCard = ({ booking, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editData, setEditData] = useState({
    start_date: booking.start_date,
    end_date: booking.end_date,
    total_amount: booking.total_amount
  });

  const handleCancelBooking = async () => {
    try {
      setLoading(true);
      await bookingService.cancelBooking(booking.id);
      if (onUpdate) onUpdate();
    } catch (error) {
      alert('Failed to cancel booking');
    } finally {
      setLoading(false);
      setShowCancelConfirm(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: {
        color: 'bg-yellow-100 text-yellow-800',
        icon: '⏳',
        label: 'Pending'
      },
      confirmed: {
        color: 'bg-green-100 text-green-800',
        icon: '✅',
        label: 'Confirmed'
      },
      cancelled: {
        color: 'bg-red-100 text-red-800',
        icon: '❌',
        label: 'Cancelled'
      },
      completed: {
        color: 'bg-blue-100 text-blue-800',
        icon: '🏁',
        label: 'Completed'
      }
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${config.color}`}>
        <span className="mr-1">{config.icon}</span>
        {config.label}
      </span>
    );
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
      month: 'short',
      day: 'numeric'
    });
  };

  const getDuration = () => {
    const start = new Date(booking.start_date);
    const end = new Date(booking.end_date);
    const timeDiff = end.getTime() - start.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysDiff;
  };

  const canCancel = () => {
    const today = new Date();
    const startDate = new Date(booking.start_date);
    return booking.status === 'pending' || 
           (booking.status === 'confirmed' && startDate > today);
  };

  const getWarehouseImage = () => {
    if (booking.warehouse?.images) {
      // Parse JSON string if needed
      let imageArray = booking.warehouse.images;
      if (typeof imageArray === 'string') {
        try {
          imageArray = JSON.parse(imageArray);
        } catch (e) {
          imageArray = [];
        }
      }
      
      if (Array.isArray(imageArray) && imageArray.length > 0) {
        const image = imageArray[0];
        if (image.startsWith('http')) {
          return image;
        }
        // Clean the image path and construct the URL
        const imagePath = image.startsWith('/uploads/') ? image.slice(9) : image;
        return `${window.BACKEND_URL || 'http://localhost:8080'}/uploads/${imagePath}`;
      }
    }
    return '/warehouse-booking/placeholder-warehouse.svg';
  };

  return (
    <div className="bg-white rounded-lg shadow-md border overflow-hidden hover:shadow-lg transition-shadow">
      {/* Header with Image and Status */}
      <div className="relative h-32">
        <img
          src={getWarehouseImage()}
          alt={booking.warehouse?.name || 'Warehouse'}
          className="w-full h-full object-cover"
          onError={(e) => {
            // First fallback to backend placeholder
            if (!e.target.src.includes('/uploads/default.jpg')) {
              e.target.src = `${window.BACKEND_URL || 'http://localhost:8080'}/uploads/default.jpg`;
            } else {
              // Final fallback to frontend placeholder
              e.target.src = '/warehouse-booking/placeholder-warehouse.svg';
            }
          }}
        />
        <div className="absolute top-3 right-3">
          {getStatusBadge(booking.status)}
        </div>
        <div className="absolute bottom-3 left-3 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-sm">
          Booking #{booking.id}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {booking.warehouse?.name || 'Warehouse'}
          </h3>
          <p className="text-sm text-gray-600 flex items-center">
            <span className="mr-1">📍</span>
            {booking.warehouse?.location || 'Location not available'}
          </p>
        </div>

        {/* Booking Details */}
        <div className="space-y-3 mb-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Start Date:</span>
              <div className="font-medium">{formatDate(booking.start_date)}</div>
            </div>
            <div>
              <span className="text-gray-600">End Date:</span>
              <div className="font-medium">{formatDate(booking.end_date)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Duration:</span>
              <div className="font-medium">{getDuration()} days</div>
            </div>
            <div>
              <span className="text-gray-600">Total Amount:</span>
              <div className="font-bold text-green-600 text-lg">
                {formatPrice(booking.total_amount)}
              </div>
            </div>
          </div>

          <div className="text-sm">
            <span className="text-gray-600">Booked on:</span>
            <div className="font-medium">
              {new Date(booking.created_at).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            <button 
              onClick={() => setShowViewModal(true)}
              className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
            >
              View
            </button>
            <button 
              onClick={() => setShowEditModal(true)}
              className="bg-yellow-600 text-white px-3 py-1 rounded text-sm hover:bg-yellow-700 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          </div>

          {canCancel() && booking.status !== 'cancelled' && (
            <button
              onClick={() => setShowCancelConfirm(true)}
              disabled={loading}
              className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Cancelling...' : 'Cancel'}
            </button>
          )}
        </div>

        {/* Payment Status */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Payment Status:</span>
            <span className={`font-medium ${
              booking.payment_status === 'paid' ? 'text-green-600' : 
              booking.payment_status === 'failed' ? 'text-red-600' : 
              'text-yellow-600'
            }`}>
              {booking.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
            </span>
          </div>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Cancel Booking
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to cancel this booking? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancelBooking}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Delete Booking
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this booking? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    setLoading(true);
                    await bookingService.deleteBooking(booking.id);
                    if (onUpdate) onUpdate();
                  } catch (error) {
                    alert('Failed to delete booking');
                  } finally {
                    setLoading(false);
                    setShowDeleteConfirm(false);
                  }
                }}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-900">
                Booking Details #{booking.id}
              </h3>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded">
                <h4 className="font-semibold mb-2">Warehouse Information</h4>
                <p><strong>Name:</strong> {booking.warehouse?.name}</p>
                <p><strong>Location:</strong> {booking.warehouse?.location}</p>
                <p><strong>Price per day:</strong> {formatPrice(booking.warehouse?.price_per_day)}</p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded">
                <h4 className="font-semibold mb-2">Booking Information</h4>
                <p><strong>Start Date:</strong> {formatDate(booking.start_date)}</p>
                <p><strong>End Date:</strong> {formatDate(booking.end_date)}</p>
                <p><strong>Duration:</strong> {getDuration()} days</p>
                <p><strong>Total Amount:</strong> {formatPrice(booking.total_amount)}</p>
                <p><strong>Status:</strong> {getStatusBadge(booking.status)}</p>
                <p><strong>Payment Status:</strong> {booking.payment_status === 'paid' ? 'Paid' : 'Unpaid'}</p>
              </div>
              
              {(booking.user || booking.guest_name) && (
                <div className="bg-gray-50 p-4 rounded">
                  <h4 className="font-semibold mb-2">Customer Information</h4>
                  <p><strong>Name:</strong> {booking.user?.name || booking.guest_name}</p>
                  <p><strong>Email:</strong> {booking.user?.email || booking.guest_email}</p>
                  <p><strong>Phone:</strong> {booking.user?.phone || booking.guest_phone}</p>
                </div>
              )}
            </div>
            
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowViewModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Edit Booking
            </h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              try {
                setLoading(true);
                await bookingService.updateBooking(booking.id, editData);
                if (onUpdate) onUpdate();
                setShowEditModal(false);
              } catch (error) {
                alert('Failed to update booking');
              } finally {
                setLoading(false);
              }
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={editData.start_date}
                    onChange={(e) => setEditData({...editData, start_date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={editData.end_date}
                    onChange={(e) => setEditData({...editData, end_date: e.target.value})}
                    min={editData.start_date}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Amount
                  </label>
                  <input
                    type="number"
                    value={editData.total_amount}
                    onChange={(e) => setEditData({...editData, total_amount: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Updating...' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingCard;