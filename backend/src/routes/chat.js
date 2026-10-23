const express = require('express');
const router = express.Router();
const ChatMessage = require('../models/ChatMessage');
const { optionalAuth, authenticate, requireAdmin } = require('../middleware/auth');

/**
 * @route   GET /api/chat/messages/:conversationId
 * @desc    Get message history for conversation
 * @access  Public / Authenticated
 */
router.get('/messages/:conversationId', optionalAuth, async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const messages = await ChatMessage.find({ conversationId })
      .populate('propertyId', 'title price location images')
      .sort({ createdAt: 1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      data: messages
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/chat/messages
 * @desc    Send a chat message
 * @access  Public / Authenticated
 */
router.post('/messages', optionalAuth, async (req, res, next) => {
  try {
    const { conversationId, message, senderName, senderType = 'user', propertyId } = req.body;

    if (!conversationId || !message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'conversationId and message are required.'
      });
    }

    let determinedSenderType = senderType;
    let senderId = null;
    let name = senderName || 'Guest Visitor';

    if (req.admin) {
      determinedSenderType = 'admin';
      senderId = req.admin._id;
      name = req.admin.name;
    } else if (req.user) {
      determinedSenderType = 'user';
      senderId = req.user._id;
      name = req.user.name || req.user.phone;
    }

    const newMessage = await ChatMessage.create({
      conversationId,
      senderType: determinedSenderType,
      senderId,
      senderName: name,
      message: message.trim(),
      propertyId: propertyId || null
    });

    const populated = await ChatMessage.findById(newMessage._id).populate('propertyId', 'title price location');

    // Real-time broadcast if socket.io is available on req.app
    const io = req.app.get('io');
    if (io) {
      io.to(conversationId).emit('new_message', populated);
      if (determinedSenderType === 'user') {
        io.to('admin_room').emit('user_chat_alert', {
          conversationId,
          message: populated
        });
      }
    }

    // Smart auto-reply for first user message if no admin is active
    const count = await ChatMessage.countDocuments({ conversationId });
    if (count === 1 && determinedSenderType === 'user') {
      setTimeout(async () => {
        try {
          const autoReply = await ChatMessage.create({
            conversationId,
            senderType: 'system',
            senderName: 'Maya AI Assistant',
            message: `Hello ${name}! Welcome to Maya Infracore. An executive is reviewing your message. How can we assist your property search today?`
          });
          if (io) {
            io.to(conversationId).emit('new_message', autoReply);
          }
        } catch (e) {
          console.error('Auto reply error', e);
        }
      }, 1000);
    }

    return res.status(201).json({
      success: true,
      data: populated
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/chat/conversations
 * @desc    List all unique conversations for Admin support dashboard
 * @access  Private (Admin / Main Admin)
 */
router.get('/conversations', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const conversations = await ChatMessage.aggregate([
      {
        $group: {
          _id: '$conversationId',
          lastMessage: { $last: '$message' },
          lastSenderName: { $last: '$senderName' },
          lastSenderType: { $last: '$senderType' },
          updatedAt: { $last: '$createdAt' },
          unreadCount: {
            $sum: {
              $cond: [{ $and: [{ $eq: ['$read', false] }, { $eq: ['$senderType', 'user'] }] }, 1, 0]
            }
          }
        }
      },
      { $sort: { updatedAt: -1 } },
      { $limit: 50 }
    ]);

    return res.status(200).json({
      success: true,
      data: conversations
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

