const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const User = require('../models/User');
const Property = require('../models/Property');
const Inquiry = require('../models/Inquiry');
const ActivityLog = require('../models/ActivityLog');
const { authenticate, requireMainAdmin } = require('../middleware/auth');
const emailService = require('../services/emailService');

// All routes require Main Admin privileges
router.use(authenticate, requireMainAdmin);

/**
 * @route   GET /api/main-admin/dashboard
 * @desc    Main Admin high-level system analytics & platform overview
 * @access  Private (Main Admin)
 */
router.get('/dashboard', async (req, res, next) => {
  try {
    const totalAdmins = await Admin.countDocuments({ role: 'admin' });
    const activeAdmins = await Admin.countDocuments({ role: 'admin', status: 'active' });
    const suspendedAdmins = await Admin.countDocuments({ role: 'admin', status: 'suspended' });
    const totalUsers = await User.countDocuments();
    const totalProperties = await Property.countDocuments();
    const totalInquiries = await Inquiry.countDocuments();

    // Calculate total portfolio valuation
    const portfolioValuation = await Property.aggregate([
      { $group: { _id: null, totalValue: { $sum: '$price' } } }
    ]);
    const totalValuation = portfolioValuation.length > 0 ? portfolioValuation[0].totalValue : 0;

    // Distribution by property type
    const propertyTypeDistribution = await Property.aggregate([
      { $group: { _id: '$propertyType', count: { $sum: 1 } } }
    ]);

    // Admin action summary (count by action)
    const adminActionStats = await ActivityLog.aggregate([
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Top active admins by activity log count
    const topActiveAdmins = await ActivityLog.aggregate([
      { $group: { _id: '$adminName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalAdmins,
          activeAdmins,
          suspendedAdmins,
          totalUsers,
          totalProperties,
          totalInquiries,
          totalValuation
        },
        propertyTypeDistribution,
        adminActionStats,
        topActiveAdmins
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/main-admin/admins
 * @desc    List all admin accounts with filters
 * @access  Private (Main Admin)
 */
router.get('/admins', async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const query = {};

    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } }
      ];
    }

    const admins = await Admin.find(query)
      .select('-password')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: admins.length,
      data: admins
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/main-admin/admins
 * @desc    Create a new admin account
 * @access  Private (Main Admin)
 */
router.post('/admins', async (req, res, next) => {
  try {
    const { name, email, phone, password, role = 'admin', department, permissions } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone, and initial password are required.'
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    const existingAdmin = await Admin.findOne({ email: cleanEmail });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'An admin account with this email already exists.'
      });
    }

    const newAdmin = await Admin.create({
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      password,
      role: role === 'main_admin' ? 'main_admin' : 'admin',
      department: department || 'Sales & Operations',
      permissions: permissions || ['manage_properties', 'manage_inquiries'],
      status: 'active',
      createdBy: req.admin._id
    });

    // Main admin activity log
    await ActivityLog.create({
      admin: req.admin._id,
      adminName: req.admin.name,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'ADMIN_CREATE',
      details: `Main Admin created new admin account for ${newAdmin.name} (${newAdmin.email}) with role "${newAdmin.role}"`,
      entityType: 'Admin',
      entityId: newAdmin._id,
      changes: {
        after: {
          name: newAdmin.name,
          email: newAdmin.email,
          role: newAdmin.role,
          department: newAdmin.department
        }
      },
      ipAddress: req.ip || '127.0.0.1'
    });

    // Send credentials alert
    await emailService.sendAdminInvite({
      email: newAdmin.email,
      name: newAdmin.name,
      tempPassword: password,
      role: newAdmin.role
    });

    return res.status(201).json({
      success: true,
      message: 'Admin account created successfully.',
      data: {
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        phone: newAdmin.phone,
        role: newAdmin.role,
        department: newAdmin.department,
        status: newAdmin.status
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/main-admin/admins/:id
 * @desc    Update admin account (permissions, status, department, password)
 * @access  Private (Main Admin)
 */
router.put('/admins/:id', async (req, res, next) => {
  try {
    const { name, phone, department, permissions, status, password, role } = req.body;
    const admin = await Admin.findById(req.params.id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin account not found.'
      });
    }

    const beforeState = admin.toObject();

    if (name) admin.name = name.trim();
    if (phone) admin.phone = phone.trim();
    if (department) admin.department = department;
    if (permissions) admin.permissions = permissions;
    if (role && (role === 'admin' || role === 'main_admin')) admin.role = role;
    if (status && ['active', 'suspended', 'inactive'].includes(status)) {
      admin.status = status;
    }
    if (password && password.length >= 6) {
      admin.password = password; // pre-save will hash
    }

    await admin.save();

    // Log the change
    await ActivityLog.create({
      admin: req.admin._id,
      adminName: req.admin.name,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: status && status !== beforeState.status ? 'ADMIN_STATUS_CHANGE' : 'ADMIN_UPDATE',
      details: `Main Admin updated admin account for ${admin.name} (${admin.email})`,
      entityType: 'Admin',
      entityId: admin._id,
      changes: {
        before: { name: beforeState.name, status: beforeState.status, role: beforeState.role },
        after: { name: admin.name, status: admin.status, role: admin.role }
      },
      ipAddress: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: 'Admin account updated successfully.',
      data: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        role: admin.role,
        department: admin.department,
        status: admin.status,
        permissions: admin.permissions
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/main-admin/admins/:id
 * @desc    Delete or deactivate admin account
 * @access  Private (Main Admin)
 */
router.delete('/admins/:id', async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin account not found.'
      });
    }

    // Prevent deleting self
    if (admin._id.toString() === req.admin._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own Main Admin account.'
      });
    }

    const deletedAdmin = admin.toObject();
    await Admin.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      admin: req.admin._id,
      adminName: req.admin.name,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'ADMIN_DELETE',
      details: `Main Admin deleted admin account of ${deletedAdmin.name} (${deletedAdmin.email})`,
      entityType: 'Admin',
      entityId: deletedAdmin._id,
      changes: {
        before: deletedAdmin,
        after: null
      },
      ipAddress: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: 'Admin account deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/main-admin/activity-logs
 * @desc    Get comprehensive audit trail of all admin activities
 * @access  Private (Main Admin)
 */
router.get('/activity-logs', async (req, res, next) => {
  try {
    const { action, entityType, adminId, search, page = 1, limit = 30 } = req.query;
    const query = {};

    if (action) query.action = action;
    if (entityType) query.entityType = entityType;
    if (adminId) query.admin = adminId;
    if (search) {
      query.$or = [
        { details: { $regex: search, $options: 'i' } },
        { adminName: { $regex: search, $options: 'i' } },
        { adminEmail: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 30;
    const skip = (pageNum - 1) * limitNum;

    const total = await ActivityLog.countDocuments(query);
    const logs = await ActivityLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      total,
      currentPage: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data: logs
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/main-admin/users
 * @desc    View and manage registered users
 * @access  Private (Main Admin)
 */
router.get('/users', async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-otp')
      .populate('savedProperties', 'title price location')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      total,
      currentPage: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data: users
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

