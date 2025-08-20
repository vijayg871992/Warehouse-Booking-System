// /backend/routes/bookings.js
const express = require('express');
const { body } = require('express-validator');
const bookingController = require('../controllers/bookingController');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

const createBookingValidation = [
  body('warehouse_id')
    .isInt({ min: 1 })
    .withMessage('Valid warehouse ID is required'),
  body('start_date')
    .isISO8601()
    .toDate()
    .withMessage('Valid start date is required'),
  body('end_date')
    .isISO8601()
    .toDate()
    .withMessage('Valid end date is required'),
  body('total_amount')
    .isFloat({ min: 0 })
    .withMessage('Valid total amount is required'),
  // Guest fields are optional but validated if provided
  body('guest_name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Guest name must be at least 2 characters'),
  body('guest_email')
    .optional()
    .isEmail()
    .withMessage('Valid guest email is required'),
  body('guest_phone')
    .optional()
    .matches(/^\d{10}$/)
    .withMessage('Valid guest phone number is required (10 digits)')
];

const checkAvailabilityValidation = [
  body('warehouse_id')
    .isInt({ min: 1 })
    .withMessage('Valid warehouse ID is required'),
  body('start_date')
    .isISO8601()
    .toDate()
    .withMessage('Valid start date is required'),
  body('end_date')
    .isISO8601()
    .toDate()
    .withMessage('Valid end date is required')
];

const updateStatusValidation = [
  body('status')
    .isIn(['pending', 'confirmed', 'cancelled', 'completed'])
    .withMessage('Valid status is required')
];

router.post('/bookings', 
  optionalAuth,
  createBookingValidation, 
  bookingController.createBooking
);
router.get('/bookings/dashboard/stats', 
  authenticateToken, 
  bookingController.getDashboardStats
);
router.get('/bookings', 
  authenticateToken, 
  bookingController.getUserBookings
);
router.get('/bookings/:id', 
  authenticateToken, 
  bookingController.getBookingById
);
router.put('/bookings/:id/status', 
  authenticateToken, 
  updateStatusValidation, 
  bookingController.updateBookingStatus
);
router.post('/bookings/check-availability', 
  optionalAuth,
  checkAvailabilityValidation, 
  bookingController.checkAvailability
);
router.delete('/bookings/:id', 
  authenticateToken, 
  bookingController.deleteBooking
);
router.put('/bookings/:id', 
  authenticateToken, 
  bookingController.updateBooking
);

module.exports = router;