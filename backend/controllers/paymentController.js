// /backend/controllers/paymentController.js
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Warehouse = require('../models/Warehouse');
const User = require('../models/User');
const { sendPaymentSuccessEmail, sendPaymentCancelledEmail } = require('../services/emailService');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createOrder = async (req, res) => {
  try {
    const { booking_id } = req.body;

    // Find booking - for guest users, user_id will be null
    const whereClause = { id: booking_id };
    if (req.user) {
      whereClause.user_id = req.user.id;
    } else {
      whereClause.user_id = null; // Guest booking
    }

    const booking = await Booking.findOne({
      where: whereClause,
      include: [
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'name']
        }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Booking is not in pending status'
      });
    }

    // SECURITY: Use server-side amount from booking, NOT client-sent amount
    const amount = parseFloat(booking.total_amount);

    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `booking_${booking_id}_${Date.now()}`,
      notes: {
        booking_id: booking_id,
        user_id: req.user ? req.user.id : 'guest',
        warehouse_name: booking.warehouse.name
      }
    };

    const order = await razorpay.orders.create(options);

    const payment = await Payment.create({
      booking_id,
      razorpay_order_id: order.id,
      amount: amount,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      order_id: order.id,
      amount: options.amount,
      currency: options.currency,
      key: process.env.RAZORPAY_KEY_ID,
      payment_id: payment.id
    });
  } catch (error) {
    console.error('Payment order creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const payment = await Payment.findOne({
      where: { razorpay_order_id },
      include: [
        {
          model: Booking,
          as: 'booking',
          include: [
            {
              model: Warehouse,
              as: 'warehouse',
              attributes: ['id', 'name']
            }
          ]
        }
      ]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found'
      });
    }

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      await payment.update({
        razorpay_payment_id,
        razorpay_signature,
        status: 'success'
      });

      await Booking.update(
        { status: 'confirmed' },
        { where: { id: payment.booking_id } }
      );

      const updatedBooking = await Booking.findByPk(payment.booking_id, {
        include: [
          {
            model: Warehouse,
            as: 'warehouse',
            attributes: ['id', 'name', 'location', 'capacity'],
            include: [{
              model: User,
              as: 'owner',
              attributes: ['id', 'name']
            }]
          },
          {
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email']
          }
        ]
      });

      // Send payment success email
      try {
        if (updatedBooking.user && updatedBooking.user.email) {
          await sendPaymentSuccessEmail({
            booking: updatedBooking,
            warehouse: updatedBooking.warehouse,
            user: updatedBooking.user,
            payment: payment
          });
        } else if (updatedBooking.guest_email) {
          // For guest bookings
          await sendPaymentSuccessEmail({
            booking: updatedBooking,
            warehouse: updatedBooking.warehouse,
            user: { name: updatedBooking.guest_name, email: updatedBooking.guest_email },
            payment: payment
          });
        }
      } catch (emailError) {
        console.error('Failed to send payment success email:', emailError);
        // Don't fail the payment verification if email fails
      }

      res.json({
        success: true,
        message: 'Payment verified successfully',
        booking: updatedBooking
      });
    } else {
      await payment.update({ status: 'failed' });
      
      res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getPaymentStatus = async (req, res) => {
  try {
    const { payment_id } = req.params;

    const payment = await Payment.findByPk(payment_id, {
      include: [
        {
          model: Booking,
          as: 'booking',
          where: { user_id: req.user.id },
          include: [
            {
              model: Warehouse,
              as: 'warehouse',
              attributes: ['id', 'name', 'location']
            }
          ]
        }
      ]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    res.json({
      success: true,
      status: payment.status,
      payment_details: payment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const handleWebhook = async (req, res) => {
  try {
    const webhookSignature = req.headers['x-razorpay-signature'];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (webhookSecret) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(req.body)
        .digest('hex');

      if (webhookSignature !== expectedSignature) {
        return res.status(400).json({
          success: false,
          message: 'Invalid webhook signature'
        });
      }
    }

    const event = JSON.parse(req.body);
    
    if (event.event === 'payment.captured') {
      const paymentEntity = event.payload.payment.entity;
      
      await Payment.update(
        { 
          razorpay_payment_id: paymentEntity.id,
          status: 'success'
        },
        { where: { razorpay_order_id: paymentEntity.order_id } }
      );

      const payment = await Payment.findOne({
        where: { razorpay_order_id: paymentEntity.order_id }
      });

      if (payment) {
        await Booking.update(
          { status: 'confirmed' },
          { where: { id: payment.booking_id } }
        );
      }
    } else if (event.event === 'payment.failed') {
      const paymentEntity = event.payload.payment.entity;
      
      await Payment.update(
        { 
          razorpay_payment_id: paymentEntity.id,
          status: 'failed'
        },
        { where: { razorpay_order_id: paymentEntity.order_id } }
      );
    }

    res.json({ received: true });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed'
    });
  }
};

const handlePaymentCancellation = async (req, res) => {
  try {
    const { razorpay_order_id } = req.body;

    const payment = await Payment.findOne({
      where: { razorpay_order_id },
      include: [
        {
          model: Booking,
          as: 'booking',
          include: [
            {
              model: Warehouse,
              as: 'warehouse',
              attributes: ['id', 'name', 'location', 'capacity'],
              include: [{
                model: User,
                as: 'owner',
                attributes: ['id', 'name']
              }]
            },
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'email']
            }
          ]
        }
      ]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found'
      });
    }

    await payment.update({ status: 'cancelled' });

    await Booking.update(
      { status: 'cancelled' },
      { where: { id: payment.booking_id } }
    );

    try {
      if (payment.booking.user && payment.booking.user.email) {
        await sendPaymentCancelledEmail({
          booking: payment.booking,
          warehouse: payment.booking.warehouse,
          user: payment.booking.user
        });
      } else if (payment.booking.guest_email) {
        await sendPaymentCancelledEmail({
          booking: payment.booking,
          warehouse: payment.booking.warehouse,
          user: { name: payment.booking.guest_name, email: payment.booking.guest_email }
        });
      }
    } catch (emailError) {
      console.error('Email send failed:', emailError);
    }

    res.json({
      success: true,
      message: 'Payment cancelled successfully'
    });
  } catch (error) {
    console.error('Cancellation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const handlePaymentSuccess = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id } = req.body;

    const payment = await Payment.findOne({
      where: { razorpay_order_id }
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    await payment.update({
      razorpay_payment_id,
      status: 'success'
    });

    await Booking.update(
      { status: 'confirmed' },
      { where: { id: payment.booking_id } }
    );

    res.json({
      success: true,
      message: 'Payment successful'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const handlePaymentFailure = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, error: paymentError } = req.body;

    const payment = await Payment.findOne({
      where: { razorpay_order_id }
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    await payment.update({
      razorpay_payment_id: razorpay_payment_id || null,
      status: 'failed',
      error_description: paymentError?.description || 'Payment failed'
    });

    res.json({
      success: true,
      message: 'Failure recorded'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const processRefund = async (req, res) => {
  try {
    const { payment_id, amount, notes } = req.body;

    const payment = await Payment.findOne({
      where: { razorpay_payment_id: payment_id },
      include: [{
        model: Booking,
        as: 'booking'
      }]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.status !== 'success') {
      return res.status(400).json({
        success: false,
        message: 'Only successful payments can be refunded'
      });
    }

    const refundAmount = amount || payment.amount * 100;

    const refund = await razorpay.payments.refund(payment.razorpay_payment_id, {
      amount: refundAmount,
      notes: notes || { reason: 'Customer request' }
    });

    await payment.update({
      status: 'refunded',
      refund_id: refund.id,
      refund_amount: refundAmount / 100
    });

    await Booking.update(
      { status: 'cancelled' },
      { where: { id: payment.booking_id } }
    );

    res.json({
      success: true,
      message: 'Refund processed successfully',
      refund: {
        id: refund.id,
        amount: refund.amount / 100,
        status: refund.status
      }
    });
  } catch (error) {
    console.error('Refund error:', error);
    res.status(500).json({
      success: false,
      message: error.error?.description || 'Refund failed'
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getPaymentStatus,
  handleWebhook,
  handlePaymentCancellation,
  handlePaymentSuccess,
  handlePaymentFailure,
  processRefund
};