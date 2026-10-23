require('dotenv').config();
const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const { Server } = require('socket.io');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const propertyRoutes = require('./routes/property');
const adminRoutes = require('./routes/admin');
const mainAdminRoutes = require('./routes/mainAdmin');
const inquiryRoutes = require('./routes/inquiry');
const notificationRoutes = require('./routes/notification');
const chatRoutes = require('./routes/chat');

// Import middleware & services
const errorHandler = require('./middleware/errorHandler');
const notificationService = require('./services/notificationService');

const app = express();
const server = http.createServer(app);

// Setup Socket.IO
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Attach io to notification service and express app
notificationService.setSocketIO(io);
app.set('io', io);

// Socket.IO event handling
io.on('connection', (socket) => {
  // Join specific conversation room (for live chat)
  socket.on('join_conversation', (conversationId) => {
    socket.join(conversationId);
  });

  // Join user room for targeted notifications
  socket.on('join_user_room', (userId) => {
    socket.join(`user_${userId}`);
  });

  // Join admin room for real-time notifications & support tickets
  socket.on('join_admin_room', () => {
    socket.join('admin_room');
  });

  // Live chat message broadcast
  socket.on('send_message', async (data) => {
    io.to(data.conversationId).emit('new_message', data);
  });

  socket.on('disconnect', () => {
    // client disconnected
  });
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    platform: 'Maya Infracore Real Estate Portal',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/main-admin', mainAdminRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chat', chatRoutes);

// Global Error Handler
app.use(errorHandler);

// Database Connection & Server Initialization
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mayainfracore';

if (process.env.NODE_ENV !== 'test') {
  mongoose
    .connect(MONGODB_URI)
    .then(() => {
      console.log('✅ Connected to MongoDB successfully.');
      server.listen(PORT, () => {
        console.log(`🚀 Maya Infracore Server running on port ${PORT}`);
        console.log(`🌐 API Endpoint: http://localhost:${PORT}/api`);
      });
    })
    .catch((err) => {
      console.error('❌ MongoDB connection error:', err.message);
      process.exit(1);
    });
}

module.exports = { app, server };

