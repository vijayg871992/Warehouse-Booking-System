// /backend/routes/admin.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Admin OTP routes
router.post('/send-otp', adminController.sendAdminOTP);
router.post('/verify-otp', adminController.verifyAdminOTP);

// Protected admin routes (require authentication)
// router.get('/info', authenticateToken, adminController.getAdminInfo);

module.exports = router;