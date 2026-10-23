const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { authenticate, optionalAuth, requireAdmin } = require('../middleware/auth');
const notificationService = require('../services/notificationService');

/**
 * @route   GET /api/notifications
 * @desc    Get notifications for user or admin
 * @access  Private / Optional
 */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const query = {};

    if (req.admin) {
      // Admins see notifications targeted to Admins or All
      query.$or = [
        { recipientType: 'Admin' },
        { recipientType: 'All' }
      ];
    } else if (req.user) {
      // Logged in users see notifications for their ID, general User, or All
      query.$or = [
        { recipientType: 'User', recipientId: req.user._id },
        { recipientType: 'All' },
        { recipientType: 'User', recipientId: null }
      ];
    } else {
      // Guests see general announcements
      query.recipientType = 'All';
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return res.status(200).json({
      success: true,
      unreadCount,
      data: notifications
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/notifications/:id/read
 * @desc    Mark a single notification as read
 * @access  Private
 */
router.put('/:id/read', authenticate, async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();

    return res.status(200).json({
      success: true,
      data: notification
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/notifications/read-all
 * @desc    Mark all matching notifications as read
 * @access  Private
 */
router.put('/read-all', authenticate, async (req, res, next) => {
  try {
    const query = {};
    if (req.admin) {
      query.$or = [{ recipientType: 'Admin' }, { recipientType: 'All' }];
    } else if (req.user) {
      query.$or = [
        { recipientType: 'User', recipientId: req.user._id },
        { recipientType: 'All' }
      ];
    }

    await Notification.updateMany(query, {
      $set: { isRead: true, readAt: new Date() }
    });

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/notifications/broadcast
 * @desc    Send broadcast notification to platform users (Admin only)
 * @access  Private (Admin / Main Admin)
 */
router.post('/broadcast', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { title, message, type = 'info', recipientType = 'All', link = '' } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Title and message are required.'
      });
    }

    const notification = await notificationService.notify({
      recipientType,
      title,
      message,
      type,
      link
    });

    return res.status(201).json({
      success: true,
      message: 'Notification broadcast successfully.',
      data: notification
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

