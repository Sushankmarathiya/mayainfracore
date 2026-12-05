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
      enum: ['user', 'bot', 'admin', 'system'],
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
    recommendations: [
      {
        _id: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
        title: String,
        city: String,
        price: Number,
        propertyType: String,
        listingType: String,
        bedrooms: Number,
        carpetAreaSqFt: Number,
        image: String
      }
    ],
    quickReplies: [{ type: String }],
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

