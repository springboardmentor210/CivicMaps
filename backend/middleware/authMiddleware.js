const jwt = require('jsonwebtoken');
const User = require('../models/User');
const BEARER_PATTERN = /^Bearer\s+(\S+)$/i;

const notAuthorized = (res, message) =>
  res.status(401).json({ success: false, message });

const protect = async (req, res, next) => {
  const match = BEARER_PATTERN.exec(req.headers.authorization || '');

  if (!match) {
    return notAuthorized(res, 'Not authorized. Please sign in.');
  }

  const token = match[1];

  try {
    if(!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured.');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return notAuthorized(res, 'Not authorized. Please sign in.');
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return notAuthorized(res, 'Session expired or invalid. Please sign in again.');
    }
    console.error('Auth check failed:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

module.exports = { protect };