// /backend/controllers/adminController.js
const { sendPaymentSuccessEmail, sendPaymentCancelledEmail } = require('../services/emailService');

// Registered admin emails - you can add more here
const REGISTERED_ADMINS = [
  'admin@vijayg.dev'
];

// Simple in-memory OTP storage (in production, use Redis or database)
const otpStorage = new Map();

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP for admin login
exports.sendAdminOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Check if email is a registered admin
    if (!REGISTERED_ADMINS.includes(email.toLowerCase().trim())) {
      return res.status(403).json({
        success: false,
        message: 'Not a registered admin'
      });
    }

    // Generate OTP
    const otp = generateOTP();
    
    // Store OTP with 5-minute expiration
    const otpData = {
      otp: otp,
      email: email,
      createdAt: Date.now(),
      expiresAt: Date.now() + (5 * 60 * 1000), // 5 minutes
      attempts: 0
    };
    
    otpStorage.set(email, otpData);

    // Create email template for OTP
    const otpEmailTemplate = {
      subject: 'Admin Login OTP - WarehouseHub',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #2196F3 0%, #21CBF3 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .otp-code { background: #fff; border: 2px solid #2196F3; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; color: #2196F3; margin: 20px 0; border-radius: 8px; letter-spacing: 5px; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🔑 WarehouseHub Admin</h1>
                <p>Login Verification</p>
              </div>
              <div class="content">
                <h2>Hello Admin!</h2>
                <p>You requested to log in to your WarehouseHub admin panel. Use the OTP code below to complete your login:</p>
                
                <div class="otp-code">${otp}</div>
                
                <p><strong>Security Notice:</strong> This OTP expires in 5 minutes. Never share this code with anyone.</p>
              </div>
              <div class="footer">
                <p>© 2025 WarehouseHub. All rights reserved.</p>
                <p>This is an automated email for admin access.</p>
              </div>
            </div>
          </body>
        </html>
      `
    };

    // Send OTP email using nodemailer directly (same config as working email service)
    try {
      const nodemailer = require('nodemailer');
      
      // Use the same Zoho configuration that's working
      const transporter = nodemailer.createTransport({
        host: 'smtp.zoho.in',
        port: 465,
        secure: true,
        auth: {
          user: process.env.EMAIL_USER || 'admin@vijayg.dev',
          pass: process.env.EMAIL_PASS || 'VijjuProMax@871992'
        },
        tls: {
          rejectUnauthorized: false
        }
      });

      const mailOptions = {
        from: `"WarehouseHub Admin" <${process.env.EMAIL_USER || 'admin@vijayg.dev'}>`,
        to: email,
        subject: otpEmailTemplate.subject,
        html: otpEmailTemplate.html
      };

      const result = await transporter.sendMail(mailOptions);
      console.log(`✅ Admin OTP sent successfully to ${email}:`, result.messageId);

    } catch (emailError) {
      console.error('❌ Failed to send OTP email:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send OTP email'
      });
    }

    res.json({
      success: true,
      message: 'OTP sent successfully'
    });

  } catch (error) {
    console.error('Error in sendAdminOTP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Verify OTP and login admin
exports.verifyAdminOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    // Check if email is a registered admin
    if (!REGISTERED_ADMINS.includes(email.toLowerCase().trim())) {
      return res.status(403).json({
        success: false,
        message: 'Not a registered admin'
      });
    }

    // Get stored OTP data
    const storedOtpData = otpStorage.get(email);

    if (!storedOtpData) {
      return res.status(400).json({
        success: false,
        message: 'OTP not found or expired'
      });
    }

    // Check if OTP has expired
    if (Date.now() > storedOtpData.expiresAt) {
      otpStorage.delete(email);
      return res.status(400).json({
        success: false,
        message: 'OTP has expired'
      });
    }

    // Check attempt limit (max 3 attempts)
    if (storedOtpData.attempts >= 3) {
      otpStorage.delete(email);
      return res.status(400).json({
        success: false,
        message: 'Too many invalid attempts. Please request a new OTP.'
      });
    }

    // Verify OTP
    if (storedOtpData.otp !== otp.trim()) {
      // Increment attempts
      storedOtpData.attempts += 1;
      otpStorage.set(email, storedOtpData);
      
      return res.status(400).json({
        success: false,
        message: `Invalid OTP. ${3 - storedOtpData.attempts} attempts remaining.`
      });
    }

    // OTP is valid - clean up and generate token
    otpStorage.delete(email);

    // Find the actual admin user in database to get correct ID
    const User = require('../models/User');
    const adminUser = await User.findOne({ where: { email: 'admin', role: 'admin' } });
    
    if (!adminUser) {
      return res.status(500).json({
        success: false,
        message: 'Admin user not found in database'
      });
    }

    // Generate JWT token (using actual admin user ID from database)
    const authConfig = require('../config/authConfig');
    const tokenPayload = { 
      id: adminUser.id,  // Use actual admin user ID from database
      email: 'admin'  // Required by auth middleware
    };
    const token = authConfig.generateToken(tokenPayload);

    console.log(`✅ Admin login successful for ${email}`);
    console.log(`🔑 Generated token payload:`, tokenPayload);
    console.log(`🔑 Using admin user ID: ${adminUser.id}`);

    res.json({
      success: true,
      message: 'Login successful',
      token: token,
      user: {
        email: email,
        role: 'admin'
      }
    });

  } catch (error) {
    console.error('Error in verifyAdminOTP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get admin info (for authenticated requests)
exports.getAdminInfo = async (req, res) => {
  try {
    const { email } = req.user; // From JWT token

    if (!REGISTERED_ADMINS.includes(email)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    res.json({
      success: true,
      user: {
        email: email,
        role: 'admin'
      }
    });

  } catch (error) {
    console.error('Error in getAdminInfo:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Clean up expired OTPs (utility function)
exports.cleanupExpiredOTPs = () => {
  const now = Date.now();
  for (const [email, otpData] of otpStorage.entries()) {
    if (now > otpData.expiresAt) {
      otpStorage.delete(email);
    }
  }
};

// Run cleanup every 10 minutes
setInterval(exports.cleanupExpiredOTPs, 10 * 60 * 1000);