// /backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authConfig = require('../config/authConfig');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const decoded = authConfig.verifyToken(token);
    console.log('🔍 Token decoded successfully:', { id: decoded.id, email: decoded.email });
    
    // Check if this is an admin user by email
    if (decoded.email === 'admin') {
      // Find admin user from database to get full details
      const adminUser = await User.findOne({ 
        where: { email: 'admin', role: 'admin', id: decoded.id } 
      });
      
      if (adminUser) {
        console.log('✅ Admin user recognized in middleware');
        req.user = {
          id: adminUser.id,
          name: adminUser.name || 'Admin',
          email: adminUser.email,
          role: adminUser.role,
          phone: adminUser.phone || '0000000000'
        };
        return next();
      }
    }

    const user = await User.findByPk(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token - user not found'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }
    
    return res.status(403).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      try {
        const decoded = authConfig.verifyToken(token);
        
        // Handle admin user
        if (decoded.id === 1 && decoded.email === 'admin') {
          req.user = {
            id: 1,
            name: 'Admin',
            email: 'admin',
            role: 'admin',
            phone: '0000000000'
          };
        } else {
          const user = await User.findByPk(decoded.id);
          if (user) {
            req.user = user;
          }
        }
      } catch (error) {
        // Ignore token validation errors for optional auth
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication for optional auth
    next();
  }
};

module.exports = {
  authenticateToken,
  authorizeRole,
  optionalAuth
};