// /backend/routes/payments.js
const express = require('express');
const { body } = require('express-validator');
const paymentController = require('../controllers/paymentController');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

const createOrderValidation = [
  body('booking_id')
    .isInt({ min: 1 })
    .withMessage('Valid booking ID is required'),
  body('amount')
    .isFloat({ min: 0 })
    .withMessage('Valid amount is required')
];

const verifyPaymentValidation = [
  body('razorpay_order_id')
    .notEmpty()
    .withMessage('Razorpay order ID is required'),
  body('razorpay_payment_id')
    .notEmpty()
    .withMessage('Razorpay payment ID is required'),
  body('razorpay_signature')
    .notEmpty()
    .withMessage('Razorpay signature is required')
];

router.post('/payments/create-order', 
  optionalAuth, 
  createOrderValidation, 
  paymentController.createOrder
);
router.post('/payments/verify', 
  optionalAuth, 
  verifyPaymentValidation, 
  paymentController.verifyPayment
);
router.get('/payments/:payment_id/status', 
  authenticateToken, 
  paymentController.getPaymentStatus
);
router.post('/payments/webhook', 
  paymentController.handleWebhook
);
router.post('/payments/cancel',
  optionalAuth,
  [
    body('razorpay_order_id')
      .notEmpty()
      .withMessage('Razorpay order ID is required')
  ],
  paymentController.handlePaymentCancellation
);

router.post('/payments/success',
  optionalAuth,
  [
    body('razorpay_payment_id').notEmpty(),
    body('razorpay_order_id').notEmpty()
  ],
  paymentController.handlePaymentSuccess
);

router.post('/payments/failure',
  optionalAuth,
  [
    body('razorpay_order_id').notEmpty()
  ],
  paymentController.handlePaymentFailure
);

router.post('/payments/refund',
  authenticateToken,
  [
    body('payment_id')
      .notEmpty()
      .withMessage('Payment ID required')
  ],
  paymentController.processRefund
);

module.exports = router;