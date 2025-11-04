# Warehouse Booking and Payment System — B2B Rental Platform with Payments

End-to-end platform for renting warehouses across India, with real-time availability tracking, Razorpay payment integration, and admin dashboards. Built with React, Node.js, Express, and MySQL, deployed at [vijayg.dev/warehouse-booking](https://vijayg.dev/warehouse-booking).

## 🎯 Live Demo

- 🌐 **Production URL**: [https://vijayg.dev/warehouse-booking](https://vijayg.dev/warehouse-booking)
- 👤 **Demo Access**: Demo login available (auto-reset daily)
- 💳 **Test Payment**: Use Razorpay test cards
- 📱 **Features**: Real-time booking, payment processing, admin analytics
- 🔧 **API Endpoint**: `https://vijayg.dev/warehouse-booking/api`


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


### Technical Stack

| Component | Technology | 
|-----------|------------|
| Frontend | React | 
| Backend | Node.js + Express |
| Database | MySQL + Sequelize | 
| Payment Gateway | Razorpay |
| Authentication | JWT + bcrypt |
| Styling | Tailwind CSS | 
| Build Tool | Vite |
| Email Service | Nodemailer |
| Process Management | PM2 |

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


3. **Environment Configuration**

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