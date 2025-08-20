# Warehouse Booking and Payment System — B2B Rental Platform with Payments

End-to-end platform for renting warehouses across India, with real-time availability tracking, Razorpay payment integration, and admin dashboards. Built with React, Node.js, Express, and MySQL, deployed at [vijayg.dev/warehouse-booking](https://vijayg.dev/warehouse-booking).

## 🎯 Live Demo

- 🌐 **Production URL**: [https://vijayg.dev/warehouse-booking](https://vijayg.dev/warehouse-booking)
- 👤 **Demo Access**: Demo login available (auto-reset daily)
- 💳 **Test Payment**: Use Razorpay test cards
- 📱 **Features**: Real-time booking, payment processing, admin analytics
- 🔧 **API Endpoint**: `https://vijayg.dev/warehouse-booking/api`

### Quick API Test
```bash
# Test health endpoint
curl https://vijayg.dev/warehouse-booking/api/health

# Get available warehouses
curl https://vijayg.dev/warehouse-booking/api/warehouses

# Check booking availability
curl -X POST https://vijayg.dev/warehouse-booking/api/warehouses/1/check-availability \
  -H "Content-Type: application/json" \
  -d '{"startDate": "2025-09-01", "endDate": "2025-09-30"}'
```

### Test Payment Cards
```
Success: 4111 1111 1111 1111
Failure: 5105 1051 0510 5100
CVV: Any 3 digits
Expiry: Any future date
```

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Payment Integration](#payment-integration)
- [Security Implementation](#security-implementation)
- [Installation & Setup](#installation--setup)
- [Production Deployment](#production-deployment)
- [Areas for Improvement](#areas-for-improvement)

## Overview

Warehouse Booking System is a comprehensive B2B platform designed to streamline warehouse rental operations with integrated payment processing, real-time availability tracking, and advanced administrative features.

### Key Features

- **Integrated Payment Gateway**: Razorpay payment processing with webhook support
- **Real-time Booking Management**: Live availability tracking and instant confirmations
- **Guest Booking Support**: Allow bookings without mandatory registration
- **Admin Dashboard**: Comprehensive analytics and management tools
- **40+ Warehouse Listings**: Pre-populated with realistic warehouse data across India
- **Advanced Search**: Multi-parameter filtering with location, size, and price
- **Email Notifications**: Automated booking confirmations and payment receipts
- **Payment Tracking**: Complete payment history with refund management
- **Responsive Design**: Mobile-first approach with modern UI/UX

### Business Features

- **Dynamic Pricing**: Flexible pricing models based on duration and size
- **Booking Calendar**: Visual availability calendar for each warehouse
- **Revenue Analytics**: Detailed financial reporting and insights
- **Customer Management**: Complete customer booking history and profiles
- **Multi-location Support**: Warehouses across major Indian cities
- **Document Management**: Digital contracts and invoices

### Technical Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Frontend | React | 18.3.1 |
| Backend | Node.js + Express | Latest |
| Database | MySQL + Sequelize | 8.0+ |
| Payment Gateway | Razorpay | Latest |
| Authentication | JWT + bcrypt | Latest |
| Styling | Tailwind CSS | 3.4.17 |
| Build Tool | Vite | 6.0.7 |
| Email Service | Nodemailer | Latest |
| Process Management | PM2 | Latest |

## Architecture

### High-Level Design

```
┌─────────────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                             │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │  Warehouse  │  │   Booking   │  │   Payment   │  │   Admin   │ │
│  │   Listing   │  │    Form     │  │   Gateway   │  │ Dashboard │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                │
                         ┌──────┴──────┐
                         │   Nginx     │
                         │Load Balancer│
                         └──────┬──────┘
                                │
┌─────────────────────────────────────────────────────────────────────┐
│                         API GATEWAY                                 │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │  Warehouse  │  │   Booking   │  │   Payment   │  │   Admin   │ │
│  │     API     │  │     API     │  │     API     │  │    API    │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────────────┐
│                      BUSINESS LOGIC LAYER                          │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │  Booking    │  │   Payment   │  │    Email    │  │ Analytics │ │
│  │   Engine    │  │  Processor  │  │   Service   │  │  Service  │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────────────┐
│                       DATABASE LAYER                                │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │ Warehouses  │  │  Bookings   │  │  Payments   │  │   Users   │ │
│  │    Table    │  │    Table    │  │    Table    │  │   Table   │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────────────┐
│                      EXTERNAL SERVICES                             │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │  Razorpay   │  │    SMTP     │  │   Google    │  │    SMS    │ │
│  │   Gateway   │  │   Server    │  │    OAuth    │  │  Gateway  │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

### Payment Flow Diagram

```
User Selects Warehouse → Booking Details → Payment Initiation
                                              ↓
                                        Razorpay Gateway
                                              ↓
                                     Payment Verification
                                              ↓
                                     Webhook Confirmation
                                              ↓
                                     Booking Confirmation
                                              ↓
                                      Email Notification
```

## API Documentation

### Authentication Endpoints

#### User Registration
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phone": "+919876543210"
}
```

#### User Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

### Warehouse Endpoints

#### List All Warehouses
```http
GET /api/warehouses
Query Parameters: location, minSize, maxSize, minPrice, maxPrice
```

#### Get Warehouse Details
```http
GET /api/warehouses/:id
```

#### Check Availability
```http
POST /api/warehouses/:id/check-availability
Content-Type: application/json

{
  "startDate": "2025-09-01",
  "endDate": "2025-09-30"
}
```

### Booking Endpoints

#### Create Booking
```http
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "warehouseId": 1,
  "startDate": "2025-09-01",
  "endDate": "2025-09-30",
  "companyName": "ABC Corp",
  "requirements": "Climate controlled area needed"
}
```

#### Get User Bookings
```http
GET /api/bookings/my-bookings
Authorization: Bearer <token>
```

### Payment Endpoints

#### Initialize Payment
```http
POST /api/payments/create-order
Content-Type: application/json

{
  "bookingId": "booking_123",
  "amount": 50000
}
```

#### Verify Payment
```http
POST /api/payments/verify
Content-Type: application/json

{
  "razorpay_order_id": "order_123",
  "razorpay_payment_id": "pay_123",
  "razorpay_signature": "signature_hash"
}
```

#### Payment Webhook
```http
POST /api/payments/webhook
X-Razorpay-Signature: webhook_signature
```

#### Process Refund
```http
POST /api/payments/refund
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "paymentId": "pay_123",
  "amount": 25000,
  "reason": "Customer cancellation"
}
```

### Admin Endpoints

#### Dashboard Statistics
```http
GET /api/admin/dashboard
Authorization: Bearer <admin-token>
```

#### Manage Bookings
```http
GET /api/admin/bookings
PUT /api/admin/bookings/:id/approve
PUT /api/admin/bookings/:id/reject
Authorization: Bearer <admin-token>
```

## Database Schema

### Warehouses Table
```sql
CREATE TABLE warehouses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  size BIGINT NOT NULL COMMENT 'Size in square feet',
  pricePerMonth DECIMAL(10, 2) NOT NULL,
  amenities JSON,
  images JSON,
  availability ENUM('available', 'occupied', 'maintenance') DEFAULT 'available',
  description TEXT,
  contactNumber VARCHAR(20),
  email VARCHAR(255),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_location (location),
  INDEX idx_price (pricePerMonth),
  INDEX idx_size (size)
);
```

### Bookings Table
```sql
CREATE TABLE bookings (
  id VARCHAR(36) PRIMARY KEY COMMENT 'UUIDv4 format',
  userId INT,
  warehouseId INT NOT NULL,
  startDate DATE NOT NULL,
  endDate DATE NOT NULL,
  totalAmount DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
  paymentStatus ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
  companyName VARCHAR(255),
  guestEmail VARCHAR(255),
  guestPhone VARCHAR(20),
  requirements TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (warehouseId) REFERENCES warehouses(id),
  INDEX idx_status (status),
  INDEX idx_dates (startDate, endDate)
);
```

### Payments Table
```sql
CREATE TABLE payments (
  id VARCHAR(36) PRIMARY KEY COMMENT 'UUIDv4 format',
  bookingId VARCHAR(36) NOT NULL,
  razorpayOrderId VARCHAR(255) UNIQUE,
  razorpayPaymentId VARCHAR(255) UNIQUE,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  status ENUM('created', 'authorized', 'captured', 'failed', 'refunded') DEFAULT 'created',
  method VARCHAR(50),
  receipt JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (bookingId) REFERENCES bookings(id),
  INDEX idx_razorpay (razorpayOrderId, razorpayPaymentId)
);
```

## Payment Integration

### Razorpay Configuration

```javascript
// Initialize Razorpay
const Razorpay = require('razorpay');
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create Order
const createOrder = async (amount, bookingId) => {
  const options = {
    amount: amount * 100, // Amount in paise
    currency: 'INR',
    receipt: `booking_${bookingId}`,
    payment_capture: 1 // Auto-capture payment (immediate settlement)
  };
  
  return await razorpay.orders.create(options);
};

// Verify Payment Signature
const verifyPayment = (orderId, paymentId, signature) => {
  const crypto = require('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  
  return expectedSignature === signature;
};
```

### Webhook Handler

```javascript
const crypto = require('crypto');

app.post('/api/payments/webhook', (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  
  // Use Razorpay's official webhook signature validation
  try {
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(JSON.stringify(req.body))
      .digest('hex');
    
    if (signature === expectedSignature) {
      // Process payment event safely
      handlePaymentEvent(req.body);
      res.status(200).send('OK');
    } else {
      res.status(400).send('Invalid signature');
    }
  } catch (error) {
    res.status(400).send('Webhook validation failed');
  }
});
```

## Security Implementation

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Role-based Access**: Admin and user role separation
- **Session Management**: HttpOnly, Secure cookies for refresh tokens
- **Token Security**: Automatic rotation and expiration handling

### Payment Security
- **Webhook Verification**: Signature validation for all webhooks
- **SSL/TLS**: Enforced HTTPS for all payment endpoints
- **PCI Compliance**: Following Razorpay's PCI DSS standards
- **Transaction Logging**: Complete audit trail for all payments

### Data Protection
- **Input Validation**: Comprehensive input sanitization
- **SQL Injection Prevention**: Parameterized queries with Sequelize
- **XSS Protection**: Content Security Policy headers
- **CORS Configuration**: Restricted to trusted origins
- **Rate Limiting**: API endpoint protection

## Installation & Setup

### Prerequisites
- Node.js 16.0 or higher
- MySQL 8.0 or higher
- Razorpay account (for payment processing)
- SMTP server access (for emails)

### Local Development Setup

1. **Clone Repository**
```bash
git clone <repository-url>
cd wbs
```

2. **Install Dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. **Database Setup**
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE warehouse_booking;"

# Run migrations
cd backend
npx sequelize-cli db:migrate

# Seed sample data
npx sequelize-cli db:seed:all
```

4. **Environment Configuration**

Backend `.env`:
```env
# Server
PORT=8080
NODE_ENV=development

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=warehouse_booking

# JWT
JWT_SECRET=your_jwt_secret_key

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Email
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:8080/auth/google/callback

# Frontend URL
CLIENT_URL=http://localhost:3000
```

5. **Run Development Servers**
```bash
# Backend
cd backend
npm run dev

# Frontend (new terminal)
cd frontend
npm run dev
```

## Production Deployment

### PM2 Configuration
```javascript
module.exports = {
  apps: [{
    name: 'warehouse-booking',
    script: 'index.js',
    cwd: '/var/www/vijayg.dev/projects/wbs/backend',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 8080
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

### Nginx Configuration
```nginx
# SPA routing fix
location /warehouse-booking/ {
    alias /var/www/vijayg.dev/projects/wbs/frontend-dist/;
    try_files $uri $uri/ /index.html;
}

# API proxy (handles all endpoints including webhooks)
location /warehouse-booking/api/ {
    proxy_pass http://127.0.0.1:8080/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Razorpay-Signature $http_x_razorpay_signature;
    proxy_cache_bypass $http_upgrade;
}
```

### Build & Deploy Commands
```bash
# Build frontend with environment
cd frontend
VITE_API_URL=https://vijayg.dev/warehouse-booking/api npm run build

# Copy to production directory (dist folder from Vite)
cp -r dist/* ../frontend-dist/

# Start/Restart with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## Areas for Improvement

### Planned Features
- **Mobile Application**: Native iOS and Android apps
- **Real-time Notifications**: WebSocket-based live updates
- **Advanced Analytics**: Demand forecasting and reporting
- **Multi-currency Support**: International payment processing
- **Subscription Plans**: Monthly/yearly packages
- **Insurance Integration**: Warehouse content protection

### Technical Enhancements
- **Microservices Architecture**: Service decomposition
- **GraphQL API**: Flexible data querying
- **Redis Caching**: Performance optimization
- **Elasticsearch**: Advanced search capabilities
- **Kubernetes Deployment**: Container orchestration
- **CI/CD Pipeline**: Automated testing and deployment
- **Monitoring Stack**: Prometheus + Grafana
- **API Rate Limiting**: Enhanced DDoS protection

### Future R&D (Advanced Features)
- **IoT Integration**: Smart warehouse monitoring
- **3D Virtual Tours**: Interactive visualization
- **Blockchain**: Smart contracts exploration
- **Dynamic Pricing**: Advanced pricing algorithms

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

### Development Standards
- Follow ESLint configuration
- Write unit tests for new features
- Update documentation
- Ensure all tests pass
- Follow semantic versioning

## 📄 License

MIT License - Free to use, modify, and distribute.

## 🏷️ Keywords & Tags

`#warehouse` `#booking-system` `#payment-gateway` `#razorpay` `#b2b` `#rental-platform` `#nodejs` `#express` `#mysql` `#react` `#jwt` `#sequelize` `#tailwindcss` `#production-ready` `#enterprise`

---

**⭐ Star this repository if you found it helpful!**