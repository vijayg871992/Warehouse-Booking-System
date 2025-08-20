// /frontend/src/components/Warehouse/WarehouseForm.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { warehouseService } from '../../services/warehouseService';

const WarehouseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    address: '',
    price_per_day: '',
    capacity: '',
    description: '',
    images: [],
  });

  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState([]);

  useEffect(() => {
    if (isEdit) {
      fetchWarehouse();
    }
  }, [id, isEdit]);

  const fetchWarehouse = async () => {
    try {
      setLoading(true);
      const response = await warehouseService.getWarehouseById(id);
      const warehouse = response.warehouse;
      
      setFormData({
        name: warehouse.name || '',
        location: warehouse.location || '',
        address: warehouse.address || '',
        price_per_day: warehouse.price_per_day || '',
        capacity: warehouse.capacity || '',
        description: warehouse.description || '',
        images: [],
      });

      // Parse images if they're in string format
      let parsedImages = warehouse.images;
      if (typeof warehouse.images === 'string') {
        try {
          parsedImages = JSON.parse(warehouse.images);
        } catch (e) {
          parsedImages = [];
        }
      }
      
      if (parsedImages && Array.isArray(parsedImages)) {
        setExistingImages(parsedImages);
      }
    } catch (err) {
      setError('Failed to fetch warehouse details');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Check file limit
    if (files.length > 5) {
      setError('Maximum 5 images allowed');
      return;
    }
    
    // Check file sizes (5MB limit per file)
    const maxSize = 5 * 1024 * 1024; // 5MB
    for (let file of files) {
      if (file.size > maxSize) {
        setError(`File ${file.name} is too large. Maximum size is 5MB per file.`);
        return;
      }
    }
    
    // Check file types
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/tiff', 'image/svg+xml'];
    for (let file of files) {
      if (!allowedTypes.includes(file.type)) {
        setError(`File ${file.name} has unsupported format. Only JPEG, JPG, PNG, GIF, WebP, BMP, TIFF, and SVG images are allowed.`);
        return;
      }
    }
    
    setFormData(prev => ({
      ...prev,
      images: files
    }));

    // Create preview URLs
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreview(previews);
  };

  const removeExistingImage = (index) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setImagePreview(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Warehouse name is required');
      return false;
    }

    if (!formData.location.trim()) {
      setError('Location is required');
      return false;
    }

    if (!formData.price_per_day || formData.price_per_day <= 0) {
      setError('Valid price per day is required');
      return false;
    }

    if (!formData.capacity || formData.capacity <= 0) {
      setError('Valid capacity is required');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const submissionData = {
        ...formData,
        price_per_day: parseFloat(formData.price_per_day),
        capacity: parseInt(formData.capacity),
        existingImages: existingImages, // Include existing images to keep
      };

      if (isEdit) {
        await warehouseService.updateWarehouse(id, submissionData);
      } else {
        await warehouseService.createWarehouse(submissionData);
      }

      navigate('/user/warehouses');
    } catch (err) {
      if (err.response?.status === 403) {
        setError('You do not have permission to perform this action. Please ensure you are logged in as admin.');
      } else if (err.response?.status === 413) {
        setError('File size too large. Please reduce image sizes and try again.');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError(`Failed to ${isEdit ? 'update' : 'create'} warehouse. Please try again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (imagePath) => {
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    // Image path already includes /uploads/ prefix from backend
    if (imagePath.startsWith('/uploads/')) {
      return `${window.BACKEND_URL || 'http://localhost:8080'}${imagePath}`;
    }
    // Fallback for paths without /uploads/ prefix
    return `${window.BACKEND_URL || 'http://localhost:8080'}/uploads/${imagePath}`;
  };

  if (loading && isEdit && !formData.name) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {isEdit ? 'Edit Warehouse' : 'Add New Warehouse'}
        </h1>
        <p className="text-gray-600 mt-2">
          {isEdit ? 'Update your warehouse information' : 'Fill in the details to list your warehouse'}
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Warehouse Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter warehouse name"
            />
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
              Location *
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter location"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
              Full Address
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter complete address"
            />
          </div>

          <div>
            <label htmlFor="price_per_day" className="block text-sm font-medium text-gray-700 mb-2">
              Price per Day (₹) *
            </label>
            <input
              type="number"
              id="price_per_day"
              name="price_per_day"
              value={formData.price_per_day}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter price per day"
            />
          </div>

          <div>
            <label htmlFor="capacity" className="block text-sm font-medium text-gray-700 mb-2">
              Capacity (sq ft) *
            </label>
            <input
              type="number"
              id="capacity"
              name="capacity"
              value={formData.capacity}
              onChange={handleChange}
              required
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter capacity in square feet"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Describe your warehouse features, amenities, etc."
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="images" className="block text-sm font-medium text-gray-700 mb-2">
              Warehouse Images
            </label>
            <input
              type="file"
              id="images"
              name="images"
              onChange={handleImageChange}
              multiple
              accept="image/*"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Select up to 5 images (max 5MB each). Supported formats: JPEG, JPG, PNG, GIF, WebP, BMP, TIFF, SVG
            </p>

            {/* Existing Images */}
            {existingImages.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Current Images</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {existingImages.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={getImageUrl(image)}
                        alt={`Existing ${index + 1}`}
                        className="w-full h-24 object-cover rounded border"
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New Image Previews */}
            {imagePreview.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">New Images</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {imagePreview.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded border"
                      />
                      <button
                        type="button"
                        onClick={() => removeNewImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8">
          <button
            type="button"
            onClick={() => navigate('/user/warehouses')}
            className="px-6 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update Warehouse' : 'Create Warehouse')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WarehouseForm;