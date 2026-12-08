const mongoose = require('mongoose');
const Notification = require('../models/Notification');

const toNotificationResponse = (notification) => ({
  id: notification._id,
  title: notification.title,
  message: notification.message,
  issueId: notification.report,
  read: notification.read,
  createdAt: notification.createdAt,
});

const serverError = (res) =>
  res.status(500).json({ success: false, message: 'Server error. Please try again.' });

const listNotifications = async (req, res) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.unread === 'true') filter.read = false;

    const [notifications, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).limit(50),
      Notification.countDocuments({ user: req.user._id, read: false }),
    ]);

    return res.status(200).json({
      success: true,
      unreadCount,
      notifications: notifications.map(toNotificationResponse),
    });
  } catch (error) {
    console.error('List notifications failed:', error.message);
    return serverError(res);
  }
};

const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid notification ID.' });
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    return res.status(200).json({
      success: true,
      notification: toNotificationResponse(notification),
    });
  } catch (error) {
    console.error('Mark notification read failed:', error.message);
    return serverError(res);
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { user: req.user._id, read: false },
      { read: true }
    );

    return res.status(200).json({ success: true, updated: result.modifiedCount });
  } catch (error) {
    console.error('Mark all notifications read failed:', error.message);
    return serverError(res);
  }
};

module.exports = { listNotifications, markAsRead, markAllAsRead };