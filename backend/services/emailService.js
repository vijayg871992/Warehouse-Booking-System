// /backend/services/emailService.js
const nodemailer = require('nodemailer');

// Email transporter configuration
const createTransporter = () => {
  // For production, you would use a real email service like Gmail, SendGrid, etc.
  // For now, we'll use a test configuration that logs emails
  // Using Zoho Mail SMTP configuration (matching authstack's working config)
  // Try the actual password first since app password is failing
  const emailPass = process.env.EMAIL_PASS || 'VijjuProMax@871992';
  
  const zohoConfig = {
    host: 'smtp.zoho.in',  // Using Zoho India server (same as authstack)
    port: 465,
    secure: true, // true for 465
    auth: {
      user: process.env.EMAIL_USER || 'admin@vijayg.dev',
      pass: emailPass  // Using the actual Zoho account password
    },
    tls: {
      rejectUnauthorized: false
    }
  };
  
  console.log('Creating Zoho email transporter with config:', {
    host: zohoConfig.host,
    port: zohoConfig.port,
    user: zohoConfig.auth.user,
    passLength: emailPass.length
  });
  
  return nodemailer.createTransport(zohoConfig);
};

// Format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

// Format date
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Generate payment success email template
const generatePaymentSuccessEmail = (bookingData) => {
  const { booking, warehouse, user, payment } = bookingData;
  
  return {
    subject: `Payment Successful - Booking Confirmed for ${warehouse.name}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #28a745; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f8f9fa; }
            .booking-details { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; }
            .footer { text-align: center; padding: 20px; color: #666; }
            .success-icon { font-size: 48px; color: #28a745; }
            table { width: 100%; border-collapse: collapse; }
            td { padding: 8px; border-bottom: 1px solid #ddd; }
            .label { font-weight: bold; width: 40%; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="success-icon">✅</div>
              <h1>Payment Successful!</h1>
              <p>Your warehouse booking has been confirmed</p>
            </div>
            
            <div class="content">
              <h2>Dear ${user.name || 'Customer'},</h2>
              
              <p>Thank you for your payment! Your booking for <strong>${warehouse.name}</strong> has been successfully confirmed.</p>
              
              <div class="booking-details">
                <h3>📋 Booking Details</h3>
                <table>
                  <tr><td class="label">Booking ID:</td><td>#${booking.id}</td></tr>
                  <tr><td class="label">Warehouse:</td><td>${warehouse.name}</td></tr>
                  <tr><td class="label">Location:</td><td>${warehouse.location}</td></tr>
                  <tr><td class="label">Check-in Date:</td><td>${formatDate(booking.start_date)}</td></tr>
                  <tr><td class="label">Check-out Date:</td><td>${formatDate(booking.end_date)}</td></tr>
                  <tr><td class="label">Duration:</td><td>${Math.ceil((new Date(booking.end_date) - new Date(booking.start_date)) / (1000 * 60 * 60 * 24))} days</td></tr>
                  <tr><td class="label">Capacity:</td><td>${warehouse.capacity.toLocaleString()} sq ft</td></tr>
                </table>
              </div>
              
              <div class="booking-details">
                <h3>💰 Payment Information</h3>
                <table>
                  <tr><td class="label">Payment ID:</td><td>${payment.razorpay_payment_id}</td></tr>
                  <tr><td class="label">Amount Paid:</td><td>${formatCurrency(booking.total_amount)}</td></tr>
                  <tr><td class="label">Payment Date:</td><td>${formatDate(payment.created_at)}</td></tr>
                  <tr><td class="label">Status:</td><td><span style="color: #28a745; font-weight: bold;">PAID</span></td></tr>
                </table>
              </div>
              
              <div class="booking-details">
                <h3>📞 Contact Information</h3>
                <p><strong>Warehouse Owner:</strong> ${warehouse.owner?.name || 'WarehouseHub'}</p>
                <p><strong>Support:</strong> support@warehousehub.com</p>
                <p><strong>Phone:</strong> +91-1234567890</p>
              </div>
              
              <div style="margin: 20px 0; padding: 15px; background-color: #d4edda; border-left: 4px solid #28a745;">
                <strong>Next Steps:</strong>
                <ul>
                  <li>You will receive warehouse access details 24 hours before check-in</li>
                  <li>Please carry a valid ID proof for verification</li>
                  <li>For any changes or cancellations, contact us immediately</li>
                </ul>
              </div>
            </div>
            
            <div class="footer">
              <p>Thank you for choosing WarehouseHub!</p>
              <p><a href="https://vijayg.dev/warehouse-booking">Visit our website</a> | <a href="https://vijayg.dev/warehouse-booking/user/bookings">View your bookings</a></p>
            </div>
          </div>
        </body>
      </html>
    `
  };
};

// Generate payment cancellation email template
const generatePaymentCancelledEmail = (bookingData) => {
  const { booking, warehouse, user } = bookingData;
  
  return {
    subject: `Booking Request Received - ${warehouse.name}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #28a745; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f8f9fa; }
            .booking-details { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; }
            .footer { text-align: center; padding: 20px; color: #666; }
            .success-icon { font-size: 48px; color: #28a745; }
            table { width: 100%; border-collapse: collapse; }
            td { padding: 8px; border-bottom: 1px solid #ddd; }
            .label { font-weight: bold; width: 40%; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="success-icon">📋</div>
              <h1>Booking Request Received</h1>
              <p>We're processing your warehouse booking</p>
            </div>
            
            <div class="content">
              <h2>Dear ${user.name || 'Customer'},</h2>
              
              <p>Thank you for your interest in <strong>${warehouse.name}</strong>. We have received your booking request and are currently processing it.</p>
              
              <div class="booking-details">
                <h3>📋 Your Booking Request</h3>
                <table>
                  <tr><td class="label">Warehouse:</td><td>${warehouse.name}</td></tr>
                  <tr><td class="label">Location:</td><td>${warehouse.location}</td></tr>
                  <tr><td class="label">Requested Check-in:</td><td>${formatDate(booking.start_date)}</td></tr>
                  <tr><td class="label">Requested Check-out:</td><td>${formatDate(booking.end_date)}</td></tr>
                  <tr><td class="label">Duration:</td><td>${Math.ceil((new Date(booking.end_date) - new Date(booking.start_date)) / (1000 * 60 * 60 * 24))} days</td></tr>
                  <tr><td class="label">Estimated Amount:</td><td>${formatCurrency(booking.total_amount)}</td></tr>
                </table>
              </div>
              
              <div style="margin: 20px 0; padding: 15px; background-color: #d4edda; border-left: 4px solid #28a745;">
                <strong>What happens next?</strong>
                <ul>
                  <li><strong>Your booking will be confirmed post verification</strong></li>
                  <li><strong>Our team will get in touch with you shortly</strong></li>
                  <li>We will verify warehouse availability and finalize the booking details</li>
                  <li>Payment arrangements will be discussed during our call</li>
                </ul>
              </div>
            </div>
            
            <div class="footer">
              <p>Thank you for choosing our warehouse booking service!</p>
            </div>
          </div>
        </body>
      </html>
    `
  };
};

// Send email function
const sendEmail = async (to, emailTemplate) => {
  try {
    const transporter = createTransporter();
    
    // Verify transporter connection first
    try {
      await transporter.verify();
      console.log('📧 Email server connection verified');
    } catch (verifyError) {
      console.error('❌ Email server connection failed:', verifyError.message);
      // Continue anyway - the actual send might still work
    }
    
    const mailOptions = {
      from: `"WarehouseHub" <${process.env.EMAIL_USER || 'admin@vijayg.dev'}>`,
      to: to,
      subject: emailTemplate.subject,
      html: emailTemplate.html
    };

    console.log('📧 Attempting to send email to:', to);
    console.log('📧 From:', mailOptions.from);
    console.log('📧 Subject:', emailTemplate.subject);

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', result.messageId);
    console.log('📧 Accepted:', result.accepted);
    console.log('📧 Response:', result.response);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    console.error('Error details:', {
      code: error.code,
      command: error.command,
      response: error.response,
      responseCode: error.responseCode
    });
    return { success: false, error: error.message };
  }
};

// Main email service functions
const sendPaymentSuccessEmail = async (bookingData) => {
  const { user } = bookingData;
  const emailTemplate = generatePaymentSuccessEmail(bookingData);
  return await sendEmail(user.email, emailTemplate);
};

const sendPaymentCancelledEmail = async (bookingData) => {
  const { user } = bookingData;
  const emailTemplate = generatePaymentCancelledEmail(bookingData);
  return await sendEmail(user.email, emailTemplate);
};

module.exports = {
  sendPaymentSuccessEmail,
  sendPaymentCancelledEmail
};