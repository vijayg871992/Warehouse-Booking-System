// client/src/components/Warehouse/WarehouseCard.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { warehouseService } from '../../services/warehouseService';

const WarehouseCard = ({ warehouse, onUpdate, showUserActions = true }) => {
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await warehouseService.deleteWarehouse(warehouse.id);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error deleting warehouse:', error);
      alert('Failed to delete warehouse');
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800',
    };

    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1) || 'Unknown'}
      </span>
    );
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  };

  const getImageUrl = (images) => {
    // Parse JSON string if needed
    let imageArray = images;
    if (typeof images === 'string') {
      try {
        imageArray = JSON.parse(images);
      } catch (e) {
        imageArray = [];
      }
    }
    
    if (!imageArray || !Array.isArray(imageArray) || imageArray.length === 0) {
      return '/warehouse-booking/placeholder-warehouse.svg';
    }
    
    // If it's a full URL, return as is
    if (imageArray[0].startsWith('http')) {
      return imageArray[0];
    }
    
    // Image path already includes /uploads/ prefix from backend
    const imagePath = imageArray[0];
    if (imagePath.startsWith('/uploads/')) {
      return `${window.BACKEND_URL || 'http://localhost:8080'}${imagePath}`;
    }
    // Fallback for paths without /uploads/ prefix
    return `${window.BACKEND_URL || 'http://localhost:8080'}/uploads/${imagePath}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative h-48">
        <img
          src={getImageUrl(warehouse.images)}
          alt={warehouse.name}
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
        <div className="absolute top-4 right-4">
          {getStatusBadge(warehouse.status)}
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {warehouse.name}
          </h3>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <span className="mr-2">📍</span>
            <span className="truncate">{warehouse.location}</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <span className="mr-2">💰</span>
            <span>{formatPrice(warehouse.price_per_day)}/day</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <span className="mr-2">📦</span>
            <span>{warehouse.capacity?.toLocaleString()} sq ft</span>
          </div>
        </div>

        {warehouse.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {warehouse.description}
          </p>
        )}

        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            <Link
              to={showUserActions ? `/user/warehouses/${warehouse.id}` : `/warehouse-details/${warehouse.id}`}
              className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
            >
              View
            </Link>
            {showUserActions ? (
              <Link
                to={`/user/warehouses/${warehouse.id}/edit`}
                className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
              >
                Edit
              </Link>
            ) : (
              <Link
                to={`/warehouse-details/${warehouse.id}`}
                className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
              >
                Book Now
              </Link>
            )}
          </div>
          
          {showUserActions && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              disabled={deleting}
              className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Confirm Delete
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{warehouse.name}"? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WarehouseCard;