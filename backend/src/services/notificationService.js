const Notification = require('../models/Notification');

class NotificationService {
  constructor() {
    this.io = null;
  }

  setSocketIO(ioInstance) {
    this.io = ioInstance;
  }

  /**
   * Create and deliver notification
   */
  async notify({ recipientType = 'User', recipientId = null, title, message, type = 'info', link = '' }) {
    try {
      const notification = await Notification.create({
        recipientType,
        recipientId,
        title,
        message,
        type,
        link
      });

      // If socket.io is initialized, emit in real-time
      if (this.io) {
        if (recipientType === 'All') {
          this.io.emit('notification', notification);
        } else if (recipientType === 'Admin') {
          this.io.to('admin_room').emit('notification', notification);
        } else if (recipientId) {
          this.io.to(`user_${recipientId.toString()}`).emit('notification', notification);
        }
      }

      return notification;
    } catch (error) {
      console.error('Error creating notification:', error.message);
      return null;
    }
  }
}

module.exports = new NotificationService();

