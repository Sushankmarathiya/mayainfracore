require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../src/models/Admin');
const User = require('../src/models/User');
const Property = require('../src/models/Property');
const Inquiry = require('../src/models/Inquiry');
const ActivityLog = require('../src/models/ActivityLog');
const Notification = require('../src/models/Notification');
const ChatMessage = require('../src/models/ChatMessage');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mayainfracore';
const DEFAULT_ADMIN_EMAIL = process.env.DEFAULT_ADMIN_EMAIL || 'admin@mayainfracore.com';
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123456';
const DEFAULT_ADMIN_PHONE = process.env.DEFAULT_ADMIN_PHONE || '+919876500000';

const initializeProductionDatabase = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB.');

    // Remove all demo/sample collections for a clean production start
    await Admin.deleteMany({});
    await User.deleteMany({});
    await Property.deleteMany({});
    await Inquiry.deleteMany({});
    await ActivityLog.deleteMany({});
    await Notification.deleteMany({});
    await ChatMessage.deleteMany({});
    console.log('🧹 Cleared all previous/demo records.');

    // Bootstrap the root Main Admin account from .env
    await Admin.create({
      name: 'Main Administrator',
      email: DEFAULT_ADMIN_EMAIL.toLowerCase().trim(),
      phone: DEFAULT_ADMIN_PHONE.trim(),
      password: DEFAULT_ADMIN_PASSWORD,
      role: 'main_admin',
      department: 'Executive Leadership',
      permissions: ['all', 'manage_properties', 'manage_inquiries', 'manage_admins', 'view_reports', 'manage_users'],
      status: 'active'
    });

    console.log(`👑 Root Main Admin initialized: ${DEFAULT_ADMIN_EMAIL}`);
    console.log('✨ Database is clean with zero demo entries. Ready for real data.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
};

initializeProductionDatabase();
