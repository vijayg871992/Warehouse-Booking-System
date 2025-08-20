// /backend/config/authConfig.js
const jwt = require('jsonwebtoken');

const authConfig = {
  secret: process.env.JWT_SECRET || 'your_super_secret_jwt_key_warehouse_booking_2024',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'your_refresh_secret_key_warehouse_booking_2024',
  expiresIn: process.env.JWT_EXPIRE || '24h',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
  
  generateToken: (payload) => {
    return jwt.sign(payload, authConfig.secret, { expiresIn: authConfig.expiresIn });
  },
  
  generateRefreshToken: (payload) => {
    return jwt.sign(payload, authConfig.refreshSecret, { expiresIn: authConfig.refreshExpiresIn });
  },
  
  verifyToken: (token) => {
    return jwt.verify(token, authConfig.secret);
  },
  
  verifyRefreshToken: (token) => {
    return jwt.verify(token, authConfig.refreshSecret);
  }
};

module.exports = authConfig;