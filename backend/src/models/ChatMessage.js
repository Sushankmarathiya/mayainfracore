const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: String,
      required: true,
      index: true
    },
    senderType: {
      type: String,
      enum: ['user', 'admin', 'system'],
      default: 'user'
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    senderName: {
      type: String,
      default: 'Customer'
    },
    message: {
      type: String,
      required: true
    },
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      default: null
    },
    read: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('ChatMessage', chatMessageSchema);

