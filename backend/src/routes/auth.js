const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Admin = require('../models/Admin');
const ActivityLog = require('../models/ActivityLog');
const { generateToken } = require('../utils/tokenUtils');
const smsService = require('../services/smsService');
const notificationService = require('../services/notificationService');
const { validateSendOTP, validateVerifyOTP, validateAdminLogin } = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');

/**
 * @route   POST /api/auth/send-otp
 * @desc    Generate and send OTP to user mobile number
 * @access  Public
 */
router.post('/send-otp', validateSendOTP, async (req, res, next) => {
  try {
    const { phone } = req.body;
    const cleanPhone = phone.trim();

    let user = await User.findOne({ phone: cleanPhone });
    if (!user) {
      user = new User({ phone: cleanPhone });
    }

    const otp = user.generateOTP();
    await user.save();

    const smsResult = await smsService.sendOTP(cleanPhone, otp);

    return res.status(200).json({
      success: true,
      message: `OTP sent successfully to ${cleanPhone}`,
      // For development/demonstration ease:
      otp: process.env.NODE_ENV !== 'production' ? otp : undefined
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP and log user in / register
 * @access  Public
 */
router.post('/verify-otp', validateVerifyOTP, async (req, res, next) => {
  try {
    const { phone, otp, name } = req.body;
    const cleanPhone = phone.trim();

    const user = await User.findOne({ phone: cleanPhone }).select('+otp.code +otp.expiresAt');
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'No pending verification found for this number. Please request a new OTP.'
      });
    }

    const isValid = user.verifyOTP(otp.trim());
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP. Please check and try again.'
      });
    }

    // Clear used OTP
    user.otp = undefined;
    if (name && (!user.name || user.name === 'Guest User')) {
      user.name = name.trim();
    }
    user.lastLogin = new Date();
    await user.save();

    const token = generateToken({
      id: user._id,
      phone: user.phone,
      role: 'user',
      name: user.name
    });

    // Notify user of successful login
    notificationService.notify({
      recipientType: 'User',
      recipientId: user._id,
      title: 'Welcome to Maya Infracore',
      message: 'You have logged in successfully. Explore premium properties across India.',
      type: 'info'
    });

    return res.status(200).json({
      success: true,
      message: 'Authentication successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        savedProperties: user.savedProperties,
        preferences: user.preferences
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/auth/admin-login
 * @desc    Email and password login for Admin / Main Admin
 * @access  Public
 */
router.post('/admin-login', validateAdminLogin, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = email.toLowerCase().trim();

    const admin = await Admin.findOne({ email: cleanEmail }).select('+password');
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    if (admin.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'This admin account is suspended or inactive. Please contact Main Admin.'
      });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    admin.lastLogin = new Date();
    await admin.save();

    // Log admin login
    await ActivityLog.create({
      admin: admin._id,
      adminName: admin.name,
      adminEmail: admin.email,
      adminRole: admin.role,
      action: 'ADMIN_LOGIN',
      details: `${admin.name} logged into ${admin.role === 'main_admin' ? 'Main Admin' : 'Admin'} Dashboard`,
      entityType: 'Admin',
      entityId: admin._id,
      ipAddress: req.ip || '127.0.0.1'
    });

    const token = generateToken({
      id: admin._id,
      email: admin.email,
      role: admin.role,
      name: admin.name
    });

    return res.status(200).json({
      success: true,
      message: 'Admin login successful',
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        role: admin.role,
        department: admin.department,
        permissions: admin.permissions
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get currently logged in user / admin session details
 * @access  Private
 */
router.get('/me', authenticate, async (req, res) => {
  if (req.admin) {
    return res.status(200).json({
      success: true,
      userType: 'admin',
      data: req.admin
    });
  }
  return res.status(200).json({
    success: true,
    userType: 'user',
    data: req.user
  });
});

module.exports = router;

