const Notification = require('../models/Notification');

const createNotification = (userId, { title, message = '', reportId = null }) =>
  Notification.create({ user: userId, title, message, report: reportId });

module.exports = { createNotification };