const express = require('express');
const router = express.Router();
const Property = require('../models/Property');
const Inquiry = require('../models/Inquiry');
const ActivityLog = require('../models/ActivityLog');
const { authenticate, requireAdmin } = require('../middleware/auth');

// All routes require Admin or Main Admin
router.use(authenticate, requireAdmin);

/**
 * @route   GET /api/admin/dashboard
 * @desc    Get dashboard metrics for admin
 * @access  Private (Admin / Main Admin)
 */
router.get('/dashboard', async (req, res, next) => {
  try {
    const totalProperties = await Property.countDocuments();
    const availableProperties = await Property.countDocuments({ status: 'Available' });
    const soldProperties = await Property.countDocuments({ status: 'Sold' });
    const totalInquiries = await Inquiry.countDocuments();
    const newInquiries = await Inquiry.countDocuments({ status: 'New' });

    // Properties added by this admin
    const myProperties = await Property.countDocuments({
      'addedBy.adminId': req.admin._id
    });

    // Recent 5 inquiries
    const recentInquiries = await Inquiry.find()
      .populate('property', 'title location price')
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent 5 properties
    const recentProperties = await Property.find()
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent activity logs
    const recentActivities = await ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(10);

    return res.status(200).json({
      success: true,
      data: {
        totalProperties,
        availableProperties,
        soldProperties,
        totalInquiries,
        newInquiries,
        myProperties,
        recentInquiries,
        recentProperties,
        recentActivities
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/admin/properties
 * @desc    Get all properties for management table with pagination & filters
 * @access  Private (Admin / Main Admin)
 */
router.get('/properties', async (req, res, next) => {
  try {
    const { search, status, propertyType, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { 'location.city': { $regex: search, $options: 'i' } }
      ];
    }
    if (status) query.status = status;
    if (propertyType) query.propertyType = propertyType;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const total = await Property.countDocuments(query);
    const properties = await Property.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      total,
      currentPage: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data: properties
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/admin/inquiries
 * @desc    Get all inquiries with filter & pagination
 * @access  Private (Admin / Main Admin)
 */
router.get('/inquiries', async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (type) query.inquiryType = type;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const total = await Inquiry.countDocuments(query);
    const inquiries = await Inquiry.find(query)
      .populate('property', 'title price location images')
      .populate('user', 'name phone email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      total,
      currentPage: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data: inquiries
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/admin/inquiries/:id
 * @desc    Update inquiry status or add admin note
 * @access  Private (Admin / Main Admin)
 */
router.put('/inquiries/:id', async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found.'
      });
    }

    if (status) {
      inquiry.status = status;
      await ActivityLog.create({
        admin: req.admin._id,
        adminName: req.admin.name,
        adminEmail: req.admin.email,
        adminRole: req.admin.role,
        action: 'INQUIRY_STATUS_CHANGE',
        details: `Inquiry #${inquiry._id} status changed to ${status}`,
        entityType: 'Inquiry',
        entityId: inquiry._id,
        ipAddress: req.ip || '127.0.0.1'
      });
    }

    if (note && note.trim()) {
      inquiry.adminNotes.push({
        note: note.trim(),
        author: req.admin.name,
        createdAt: new Date()
      });
      await ActivityLog.create({
        admin: req.admin._id,
        adminName: req.admin.name,
        adminEmail: req.admin.email,
        adminRole: req.admin.role,
        action: 'INQUIRY_NOTE_ADD',
        details: `Note added to inquiry #${inquiry._id} by ${req.admin.name}`,
        entityType: 'Inquiry',
        entityId: inquiry._id,
        ipAddress: req.ip || '127.0.0.1'
      });
    }

    await inquiry.save();

    return res.status(200).json({
      success: true,
      message: 'Inquiry updated successfully.',
      data: inquiry
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/admin/my-activity
 * @desc    Get activity logs performed by current admin
 * @access  Private (Admin / Main Admin)
 */
router.get('/my-activity', async (req, res, next) => {
  try {
    const logs = await ActivityLog.find({ admin: req.admin._id })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      data: logs
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

