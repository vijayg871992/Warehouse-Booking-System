// /backend/controllers/bookingController.js
const Booking = require('../models/Booking');
const Warehouse = require('../models/Warehouse');
const User = require('../models/User');
const Payment = require('../models/Payment');
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');

const createBooking = async (req, res) => {
  try {
    // Check validation errors first
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { warehouse_id, start_date, end_date, total_amount, guest_name, guest_email, guest_phone } = req.body;
    
    // Check if user is authenticated or guest info is provided
    const isAuthenticated = req.user != null;
    
    if (!isAuthenticated && (!guest_name || !guest_email || !guest_phone)) {
      return res.status(400).json({
        success: false,
        message: 'Either authentication or guest contact information is required'
      });
    }

    const warehouse = await Warehouse.findOne({
      where: { id: warehouse_id, status: 'active' }
    });

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    const conflictingBooking = await Booking.findOne({
      where: {
        warehouse_id,
        status: { [Op.in]: ['pending', 'confirmed'] },
        [Op.or]: [
          {
            start_date: { [Op.between]: [start_date, end_date] }
          },
          {
            end_date: { [Op.between]: [start_date, end_date] }
          },
          {
            [Op.and]: [
              { start_date: { [Op.lte]: start_date } },
              { end_date: { [Op.gte]: end_date } }
            ]
          }
        ]
      }
    });

    if (conflictingBooking) {
      return res.status(400).json({
        success: false,
        message: 'Warehouse is not available for the selected dates'
      });
    }

    const booking = await Booking.create({
      warehouse_id,
      user_id: isAuthenticated ? req.user.id : null,
      start_date,
      end_date,
      total_amount: parseFloat(total_amount),
      guest_name: isAuthenticated ? null : guest_name,
      guest_email: isAuthenticated ? null : guest_email,
      guest_phone: isAuthenticated ? null : guest_phone,
    });

    const createdBooking = await Booking.findByPk(booking.id, {
      include: [
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'name', 'location', 'price_per_day']
        },
        ...(isAuthenticated ? [{
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }] : [])
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: createdBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    // Admin can see all bookings
    const whereClause = {};
    if (status && status !== 'all') {
      whereClause.status = status;
    }

    const offset = (page - 1) * limit;

    const { count, rows: bookings } = await Booking.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'name', 'location', 'price_per_day', 'images']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone'],
          required: false
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    // Admin can see any booking
    const booking = await Booking.findOne({
      where: { id },
      include: [
        {
          model: Warehouse,
          as: 'warehouse',
          include: [
            {
              model: User,
              as: 'owner',
              attributes: ['id', 'name', 'email']
            }
          ]
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone'],
          required: false
        }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    // Admin can update any booking
    const booking = await Booking.findOne({
      where: { id }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    await booking.update({ status });

    const updatedBooking = await Booking.findByPk(id, {
      include: [
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'name', 'location', 'price_per_day']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone'],
          required: false
        }
      ]
    });

    res.json({
      success: true,
      message: 'Booking status updated successfully',
      booking: updatedBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const checkAvailability = async (req, res) => {
  try {
    // Check validation errors first
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { warehouse_id, start_date, end_date } = req.body;

    const warehouse = await Warehouse.findOne({
      where: { id: warehouse_id, status: 'active' }
    });

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    const conflictingBooking = await Booking.findOne({
      where: {
        warehouse_id,
        status: { [Op.in]: ['pending', 'confirmed'] },
        [Op.or]: [
          {
            start_date: { [Op.between]: [start_date, end_date] }
          },
          {
            end_date: { [Op.between]: [start_date, end_date] }
          },
          {
            [Op.and]: [
              { start_date: { [Op.lte]: start_date } },
              { end_date: { [Op.gte]: end_date } }
            ]
          }
        ]
      }
    });

    res.json({
      success: true,
      available: !conflictingBooking,
      message: conflictingBooking ? 'Warehouse is not available for the selected dates' : 'Warehouse is available'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.id : null;

    // Admin can delete any booking, regular users can only delete their own
    let whereClause = { id };
    if (userId && req.user.role !== 'admin') {
      whereClause.user_id = userId;
    }

    const booking = await Booking.findOne({
      where: whereClause
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or you do not have permission to delete it'
      });
    }

    // Check if user owns this booking (for non-admin authenticated users)
    if (userId && req.user.role !== 'admin' && booking.user_id && booking.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own bookings'
      });
    }

    // First delete related payments to avoid foreign key constraint error
    await Payment.destroy({
      where: { booking_id: id }
    });

    // Then delete the booking
    await booking.destroy();

    console.log(`Booking ${id} deleted successfully by user ${userId}`);

    res.json({
      success: true,
      message: 'Booking deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { start_date, end_date, total_amount } = req.body;

    const booking = await Booking.findOne({
      where: { id }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (start_date || end_date) {
      const warehouse_id = booking.warehouse_id;
      const checkStart = start_date || booking.start_date;
      const checkEnd = end_date || booking.end_date;

      const conflictingBooking = await Booking.findOne({
        where: {
          id: { [Op.ne]: id },
          warehouse_id,
          status: { [Op.in]: ['pending', 'confirmed'] },
          [Op.or]: [
            {
              start_date: { [Op.between]: [checkStart, checkEnd] }
            },
            {
              end_date: { [Op.between]: [checkStart, checkEnd] }
            },
            {
              [Op.and]: [
                { start_date: { [Op.lte]: checkStart } },
                { end_date: { [Op.gte]: checkEnd } }
              ]
            }
          ]
        }
      });

      if (conflictingBooking) {
        return res.status(400).json({
          success: false,
          message: 'Warehouse is not available for the selected dates'
        });
      }
    }

    await booking.update({
      ...(start_date && { start_date }),
      ...(end_date && { end_date }),
      ...(total_amount && { total_amount })
    });

    const updatedBooking = await Booking.findByPk(id, {
      include: [
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'name', 'location', 'price_per_day']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone'],
          required: false
        }
      ]
    });

    res.json({
      success: true,
      message: 'Booking updated successfully',
      booking: updatedBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    // Get total warehouses count
    const totalWarehouses = await Warehouse.count({
      where: { status: 'active' }
    });

    // Get active bookings count (both pending and confirmed bookings)
    const activeBookings = await Booking.count({
      where: { 
        status: { [Op.in]: ['pending', 'confirmed'] },
        end_date: { [Op.gte]: new Date() }
      }
    });


    res.json({
      success: true,
      stats: {
        totalWarehouses,
        activeBookings
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  getBookingById,
  updateBookingStatus,
  checkAvailability,
  deleteBooking,
  updateBooking,
  getDashboardStats
};