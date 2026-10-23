const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    },
    adminName: {
      type: String,
      required: true
    },
    adminEmail: {
      type: String,
      default: ''
    },
    adminRole: {
      type: String,
      default: 'admin'
    },
    action: {
      type: String,
      required: true,
      enum: [
        'PROPERTY_CREATE',
        'PROPERTY_UPDATE',
        'PROPERTY_DELETE',
        'ADMIN_CREATE',
        'ADMIN_UPDATE',
        'ADMIN_DELETE',
        'ADMIN_STATUS_CHANGE',
        'INQUIRY_STATUS_CHANGE',
        'INQUIRY_NOTE_ADD',
        'ADMIN_LOGIN',
        'SYSTEM_SETTINGS_CHANGE'
      ]
    },
    details: {
      type: String,
      required: true
    },
    entityType: {
      type: String,
      enum: ['Property', 'Admin', 'Inquiry', 'User', 'System'],
      required: true
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    changes: {
      before: { type: mongoose.Schema.Types.Mixed, default: null },
      after: { type: mongoose.Schema.Types.Mixed, default: null }
    },
    ipAddress: {
      type: String,
      default: '127.0.0.1'
    }
  },
  {
    timestamps: true
  }
);

activityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);

