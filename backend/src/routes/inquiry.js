const express = require('express');
const router = express.Router();
const Inquiry = require('../models/Inquiry');
const Property = require('../models/Property');
const ActivityLog = require('../models/ActivityLog');
const { authenticate, requireAdmin, optionalAuth } = require('../middleware/auth');
const { validateInquiry } = require('../middleware/validation');
const notificationService = require('../services/notificationService');

/**
 * @route   POST /api/inquiries
 * @desc    Submit a new inquiry (Public or Authenticated User)
 * @access  Public
 */
router.post('/', optionalAuth, validateInquiry, async (req, res, next) => {
  try {
    const { propertyId, name, email, phone, message, inquiryType, preferredVisitDate } = req.body;

    let property = null;
    if (propertyId) {
      property = await Property.findById(propertyId);
      if (property) {
        property.inquiriesCount += 1;
        await property.save();
      }
    }

    const inquiry = await Inquiry.create({
      property: propertyId || null,
      user: req.user ? req.user._id : null,
      name: name.trim(),
      email: email ? email.trim() : '',
      phone: phone.trim(),
      message: message.trim(),
      inquiryType: inquiryType || 'Property Inquiry',
      preferredVisitDate: preferredVisitDate ? new Date(preferredVisitDate) : null,
      status: 'New'
    });

    // Notify admins about new inquiry
    await notificationService.notify({
      recipientType: 'Admin',
      title: 'New Client Inquiry Received',
      message: `${name} inquired about: ${property ? property.title : 'General Real Estate Consulting'} (${phone})`,
      type: 'inquiry',
      link: '/admin/inquiries'
    });

    // If user is logged in, confirm inquiry to user
    if (req.user) {
      await notificationService.notify({
        recipientType: 'User',
        recipientId: req.user._id,
        title: 'Inquiry Submitted Successfully',
        message: 'Our dedicated property advisor will contact you shortly.',
        type: 'success'
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully. A Maya Infracore advisor will connect with you soon.',
      data: inquiry
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/inquiries
 * @desc    Get inquiries list (Admin only)
 * @access  Private (Admin / Main Admin)
 */
router.get('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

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
 * @route   GET /api/inquiries/:id
 * @desc    Get inquiry details
 * @access  Private (Admin / Main Admin)
 */
router.get('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id)
      .populate('property')
      .populate('user', 'name phone email');

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: inquiry
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/inquiries/:id
 * @desc    Update status or add note to inquiry
 * @access  Private (Admin / Main Admin)
 */
router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { status, note, assignedTo } = req.body;
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found.'
      });
    }

    if (status) inquiry.status = status;
    if (assignedTo) inquiry.assignedTo = assignedTo;
    if (note && note.trim()) {
      inquiry.adminNotes.push({
        note: note.trim(),
        author: req.admin.name,
        createdAt: new Date()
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

module.exports = router;

