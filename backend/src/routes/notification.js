const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { authenticate, optionalAuth, requireAdmin } = require('../middleware/auth');
const notificationService = require('../services/notificationService');

const getActorId = (req) => {
  if (req.admin) return req.admin._id;
  if (req.user) return req.user._id;
  return null;
};

const computeIsRead = (notif, actorId) => {
  if (notif.recipientId) {
    return Boolean(notif.isRead);
  }
  if (actorId && Array.isArray(notif.readBy)) {
    return notif.readBy.some((id) => id.toString() === actorId.toString());
  }
  return Boolean(notif.isRead);
};

/**
 * @route   GET /api/notifications
 * @desc    Get notifications for user or admin
 * @access  Private / Optional
 */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const query = {};
    const actorId = getActorId(req);

    if (req.admin) {
      query.$or = [
        { recipientType: 'Admin' },
        { recipientType: 'All' }
      ];
    } else if (req.user) {
      query.$or = [
        { recipientType: 'User', recipientId: req.user._id },
        { recipientType: 'All' },
        { recipientType: 'User', recipientId: null }
      ];
    } else {
      query.recipientType = 'All';
    }

    const rawNotifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const notifications = rawNotifications.map((n) => ({
      ...n,
      isRead: computeIsRead(n, actorId)
    }));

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
 * @route   PUT /api/notifications/read-all
 * @desc    Mark all matching notifications as read
 * @access  Private
 */
router.put('/read-all', authenticate, async (req, res, next) => {
  try {
    const actorId = getActorId(req);
    const sharedQuery = {};
    const personalQuery = {};

    if (req.admin) {
      sharedQuery.$or = [
        { recipientType: 'Admin', recipientId: null },
        { recipientType: 'All' }
      ];
    } else if (req.user) {
      personalQuery.recipientType = 'User';
      personalQuery.recipientId = req.user._id;
      sharedQuery.$or = [
        { recipientType: 'User', recipientId: null },
        { recipientType: 'All' }
      ];
    }

    if (Object.keys(personalQuery).length > 0) {
      await Notification.updateMany(personalQuery, {
        $set: { isRead: true, readAt: new Date() }
      });
    }

    if (actorId && Object.keys(sharedQuery).length > 0) {
      await Notification.updateMany(sharedQuery, {
        $addToSet: { readBy: actorId }
      });
    }

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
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
    const actorId = getActorId(req);
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    if (notification.recipientId) {
      notification.isRead = true;
      notification.readAt = new Date();
    } else if (actorId) {
      const alreadyRead = notification.readBy.some((id) => id.toString() === actorId.toString());
      if (!alreadyRead) {
        notification.readBy.push(actorId);
      }
    }

    await notification.save();

    return res.status(200).json({
      success: true,
      data: {
        ...notification.toObject(),
        isRead: true
      }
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
