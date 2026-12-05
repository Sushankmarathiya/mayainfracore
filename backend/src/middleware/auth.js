const { verifyToken } = require('../utils/tokenUtils');
const User = require('../models/User');
const Admin = require('../models/Admin');

/**
 * Middleware to verify JWT token for either User or Admin
 */
const authenticate = async (req, res, next) => {
  try {
    let token = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token missing. Please log in.'
      });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token. Please log in again.'
      });
    }

    if (decoded.role === 'admin' || decoded.role === 'main_admin') {
      const admin = await Admin.findById(decoded.id).select('-password');
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Admin account not found.' });
      }
      if (admin.status !== 'active') {
        return res.status(403).json({ success: false, message: 'Admin account is suspended or inactive.' });
      }
      req.admin = admin;
      req.userRole = admin.role;
      return next();
    } else {
      const user = await User.findById(decoded.id);
      if (!user) {
        return res.status(401).json({ success: false, message: 'User account not found.' });
      }
      if (!user.isActive) {
        return res.status(403).json({ success: false, message: 'User account is deactivated.' });
      }
      req.user = user;
      req.userRole = 'user';
      return next();
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authentication failure',
      error: error.message
    });
  }
};

/**
 * Middleware to require Customer/User access only
 */
const requireUser = (req, res, next) => {
  if (!req.user || req.userRole !== 'user') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Customer user account required.'
    });
  }
  next();
};

/**
 * Middleware to require Admin access (Admin or Main Admin)
 */
const requireAdmin = (req, res, next) => {
  if (!req.admin || (req.admin.role !== 'admin' && req.admin.role !== 'main_admin')) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrator privileges required.'
    });
  }
  next();
};

/**
 * Middleware to require Main Admin access only
 */
const requireMainAdmin = (req, res, next) => {
  if (!req.admin || req.admin.role !== 'main_admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Main Administrator privileges required.'
    });
  }
  next();
};

/**
 * Optional authentication: attaches user/admin if token valid, does not fail if unauthenticated
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      if (decoded) {
        if (decoded.role === 'admin' || decoded.role === 'main_admin') {
          const admin = await Admin.findById(decoded.id).select('-password');
          if (admin && admin.status === 'active') {
            req.admin = admin;
            req.userRole = admin.role;
          }
        } else {
          const user = await User.findById(decoded.id);
          if (user && user.isActive) {
            req.user = user;
            req.userRole = 'user';
          }
        }
      }
    }
  } catch (err) {
    // silently continue without attaching
  }
  next();
};

module.exports = {
  authenticate,
  requireUser,
  requireAdmin,
  requireMainAdmin,
  optionalAuth
};

