// client/src/components/Warehouse/WarehouseDetails.jsx

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { warehouseService } from '../../services/warehouseService';
import { useAuth } from '../../context/AuthContext';
import BookingForm from '../Booking/BookingForm';

const WarehouseDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [warehouse, setWarehouse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    const fetchWarehouse = async () => {
      try {
        setLoading(true);
        const response = await warehouseService.getWarehouseById(id);
        setWarehouse(response.warehouse);
      } catch (err) {
        setError('Failed to fetch warehouse details');
        console.error('Error fetching warehouse:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchWarehouse();
  }, [id]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/warehouse-booking/placeholder-warehouse.svg';
    if (imagePath.startsWith('http')) return imagePath;
    
    // Image path already includes /uploads/ prefix from backend
    if (imagePath.startsWith('/uploads/')) {
      return `${window.BACKEND_URL || 'http://localhost:8080'}${imagePath}`;
    }
    // Fallback for paths without /uploads/ prefix
    return `${window.BACKEND_URL || 'http://localhost:8080'}/uploads/${imagePath}`;
  };

  const handlePrevImage = () => {
    setCurrentImageIndex(prev => 
      prev === 0 ? (warehouse.images?.length || 1) - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex(prev => 
      prev === (warehouse.images?.length || 1) - 1 ? 0 : prev + 1
    );
  };

  const handleBookingSuccess = (booking) => {
    setShowBookingForm(false);
    setBookingSuccess(true);
    // Auto-hide success message after 5 seconds
    setTimeout(() => setBookingSuccess(false), 5000);
  };

  // Check if current user is admin
  const isAdmin = user && (user.role === 'admin' || user.email === 'admin');


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !warehouse) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {error || 'Warehouse not found'}
          </h2>
          <Link
            to="/WarehouseSolution"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Back to Warehouses
          </Link>
        </div>
      </div>
    );
  }

  // Parse images JSON string if needed
  let parsedImages = warehouse.images;
  if (typeof warehouse.images === 'string') {
    try {
      parsedImages = JSON.parse(warehouse.images);
    } catch (e) {
      parsedImages = [];
    }
  }
  
  const images = parsedImages && Array.isArray(parsedImages) && parsedImages.length > 0 
    ? parsedImages 
    : ['/warehouse-booking/placeholder-warehouse.svg'];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="mb-8">
        <div className="flex items-center space-x-2 text-sm">
          <Link to="/" className="text-blue-600 hover:text-blue-800">Home</Link>
          <span className="text-gray-500">/</span>
          <Link to="/WarehouseSolution" className="text-blue-600 hover:text-blue-800">Warehouses</Link>
          <span className="text-gray-500">/</span>
          <span className="text-gray-900">{warehouse.name}</span>
        </div>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images Section */}
        <div className="space-y-4">
          <div className="relative h-96 bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={getImageUrl(images[currentImageIndex])}
              alt={`${warehouse.name} - Image ${currentImageIndex + 1}`}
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
            
            {images.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
                >
                  ←
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
                >
                  →
                </button>
                
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                  {images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-3 h-3 rounded-full ${
                        index === currentImageIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Thumbnail Grid */}
          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {images.slice(0, 5).map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`h-20 rounded border-2 overflow-hidden ${
                    index === currentImageIndex ? 'border-blue-500' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={getImageUrl(image)}
                    alt={`Thumbnail ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // First fallback to backend placeholder
                      if (!e.target.src.includes('/uploads/default.jpg')) {
                        e.target.src = `${window.BACKEND_URL || 'http://localhost:8080'}/uploads/default.jpg`;
                      } else {
                        // Final fallback to frontend placeholder
                        e.target.src = '/placeholder-warehouse.svg';
                      }
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Section */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{warehouse.name}</h1>
            <div className="flex items-center text-lg text-gray-600">
              <span className="mr-2">📍</span>
              <span>{warehouse.location}</span>
            </div>
          </div>

          {/* Key Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600">Price per Day</div>
                <div className="text-xl font-bold text-green-600">
                  {formatPrice(warehouse.price_per_day)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Capacity</div>
                <div className="text-xl font-semibold text-gray-900">
                  {warehouse.capacity?.toLocaleString()} sq ft
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Status</div>
                <div className={`inline-flex px-2 py-1 text-sm font-semibold rounded-full ${
                  warehouse.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {warehouse.status?.charAt(0).toUpperCase() + warehouse.status?.slice(1)}
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {warehouse.description && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
              <p className="text-gray-600 leading-relaxed">{warehouse.description}</p>
            </div>
          )}

          {/* Address */}
          {warehouse.address && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Address</h3>
              <p className="text-gray-600">{warehouse.address}</p>
            </div>
          )}

          {/* Booking Button - Only show for non-admin users */}
          {!isAdmin && warehouse.status === 'active' && (
            <div className="pt-6 border-t">
              {bookingSuccess && (
                <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                  <div className="flex items-center">
                    <span className="mr-2">✅</span>
                    <span>Booking request submitted successfully! Check your email for payment confirmation.</span>
                  </div>
                </div>
              )}
              <button
                onClick={() => setShowBookingForm(true)}
                className="w-full bg-blue-600 text-white text-lg font-semibold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
              >
                <span className="mr-2">📅</span>
                Book This Warehouse
              </button>
              <p className="text-sm text-gray-500 text-center mt-2">
                Secure booking with instant confirmation
              </p>
            </div>
          )}

        </div>
      </div>

      {/* Features Section */}
      <div className="mt-12">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Features & Amenities</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <span className="text-2xl">🔒</span>
            <span className="text-gray-700">Secure Storage</span>
          </div>
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <span className="text-2xl">🚛</span>
            <span className="text-gray-700">Loading Dock</span>
          </div>
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <span className="text-2xl">🌡️</span>
            <span className="text-gray-700">Climate Control</span>
          </div>
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <span className="text-2xl">📹</span>
            <span className="text-gray-700">CCTV Security</span>
          </div>
        </div>
      </div>

      {/* Booking Form Modal */}
      {showBookingForm && (
        <BookingForm
          warehouse={warehouse}
          onClose={() => setShowBookingForm(false)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
};

export default WarehouseDetails;