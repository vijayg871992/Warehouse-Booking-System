// /backend/controllers/authController.js
const User = require('../models/User');
const authConfig = require('../config/authConfig');
const { validationResult } = require('express-validator');

const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, phone, password, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      role: role || 'user'
    });

    const token = authConfig.generateToken({ id: user.id, email: user.email });
    const refreshToken = authConfig.generateRefreshToken({ id: user.id });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: user.toJSON(),
      token,
      refreshToken
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Admin-only login
    if (email === 'admin' && password === 'admin123') {
      const adminUser = {
        id: 1,
        name: 'Admin',
        email: 'admin',
        role: 'admin',
        phone: '0000000000'
      };

      const token = authConfig.generateToken({ id: adminUser.id, email: adminUser.email });
      const refreshToken = authConfig.generateRefreshToken({ id: adminUser.id });

      return res.json({
        success: true,
        message: 'Login successful',
        user: adminUser,
        token,
        refreshToken
      });
    }

    // Check for regular user in database (case-insensitive email)
    const sequelize = require('../config/database');
    const user = await User.findOne({ 
      where: sequelize.where(
        sequelize.fn('LOWER', sequelize.col('email')), 
        email.toLowerCase()
      )
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const token = authConfig.generateToken({ id: user.id, email: user.email });
    const refreshToken = authConfig.generateRefreshToken({ id: user.id });

    return res.json({
      success: true,
      message: 'Login successful',
      user: user.toJSON(),
      token,
      refreshToken
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const logout = async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    // Handle admin user (check by email and role)
    if (req.user.email === 'admin' && req.user.role === 'admin') {
      return res.json({
        success: true,
        user: {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          phone: req.user.phone
        }
      });
    }

    // Fetch regular user from database
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    return res.json({
      success: true,
      user: user.toJSON()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  register,
  login,
  logout,
  getCurrentUser
};