const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { hashValue, generateCode, generateResetToken, safeEqual } = require('../utils/resetSecurity');
const { sendResetCode } = require('../utils/sendEmail');
const { createNotification } = require('../utils/notify');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isFilled = (value) => typeof value === 'string' && value.trim() !== '';

const passwordProblem = (password) => {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (!/[a-z]/.test(password)) return 'Password needs at least one lowercase letter.';
  if (!/[A-Z]/.test(password)) return 'Password needs at least one uppercase letter.';
  if (!/[0-9]/.test(password)) return 'Password needs at least one number.';
  return null;
};

const validCoordinate = (value, limit) => {
  const isNumber = typeof value === 'number';
  const isNumericText = typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value.trim());
  if (!isNumber && !isNumericText) return null;
  const number = Number(value);
  return Number.isFinite(number) && Math.abs(number) <= limit ? number : null;
};

const toUserResponse = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  location: user.location,
  latitude: user.latitude,
  longitude: user.longitude,
  role: user.role,
});

const registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, location, password, latitude, longitude } = req.body;

    const errors = {};
    if (!isFilled(firstName)) errors.firstName = 'First name is required.';
    if (!isFilled(lastName)) errors.lastName = 'Last name is required.';
    if (!isFilled(email) || !EMAIL_PATTERN.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!isFilled(location)) errors.location = 'Location is required.';
    const passwordError = passwordProblem(password);
    if (passwordError) errors.password = passwordError;

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the highlighted fields.',
        errors,
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const lat = validCoordinate(latitude, 90);
    const lng = validCoordinate(longitude, 180);
    const hasCoordinates = lat !== null && lng !== null;
    //User Creation
    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      location: location.trim(),
      latitude: hasCoordinates ? lat : null,
      longitude: hasCoordinates ? lng : null,
      password,
      role: 'citizen', //Default role of user
    });

    createNotification(user._id, {
      title: 'Welcome to CivicMaps',
      message: 'Your account is ready. You can now report issues in your community.',
    }).catch((error) => {
      console.error('Welcome notification failed:', error.message);
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token: generateToken(user._id),
      user: toUserResponse(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Please check the information you entered.',
      });
    }
    console.error('Sign up failed:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

//Sign in user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!isFilled(email) || typeof password !== 'string' || password === '') {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    if (!EMAIL_PATTERN.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid email address.',
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    const passwordMatches = user ? await user.comparePassword(password) : false;

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      token: generateToken(user._id),
      user: toUserResponse(user),
    });
  } catch (error) {
    console.error('Sign in failed:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

//Forgot Password
const RESET_CODE_MINUTES = 10;
const RESEND_SECONDS = 60;
const GENERIC_RESET_MESSAGE =
  'If that address is registered, a verification code has been sent.';

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!isFilled(email) || !EMAIL_PATTERN.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid email address.',
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+resetCodeSentAt');

    const tooSoon =
      user &&
      user.resetCodeSentAt &&
      Date.now() - user.resetCodeSentAt.getTime() < RESEND_SECONDS * 1000;

    if (user && !tooSoon) {
      const code = generateCode();
      user.resetCodeHash = hashValue(code);
      user.resetCodeExpires = new Date(Date.now() + RESET_CODE_MINUTES * 60 * 1000);
      user.resetCodeAttempts = 0;
      user.resetCodeSentAt = new Date();
      user.resetTokenHash = undefined;
      user.resetTokenExpires = undefined;
      await user.save();
      await sendResetCode(user.email, code);
    }

    return res.status(200).json({ success: true, message: GENERIC_RESET_MESSAGE });
  } catch (error) {
    console.error('Forgot password failed:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    });
  }
};

const getCurrentUser = (req, res) =>
  res.status(200).json({
    success: true,
    user: toUserResponse(req.user),
  });

const MAX_RESET_ATTEMPTS = 5;
const RESET_TOKEN_MINUTES = 15;
const INVALID_CODE_MESSAGE = 'Invalid or expired code. Request a new code if needed.';

const verifyResetCode = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!isFilled(email) || !EMAIL_PATTERN.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
    }
    if (typeof code !== 'string' || !/^\d{6}$/.test(code.trim())) {
      return res.status(400).json({ success: false, message: 'Enter the 6-digit code.' });
    }

    const user = await User.findOneAndUpdate(
      {
        email: email.trim().toLowerCase(),
        resetCodeExpires: { $gt: new Date() },
        resetCodeAttempts: { $lt: MAX_RESET_ATTEMPTS },
      },
      { $inc: { resetCodeAttempts: 1 } },
      { new: true }
    ).select('+resetCodeHash');

    if (!user || !user.resetCodeHash || !safeEqual(user.resetCodeHash, hashValue(code.trim()))) {
      return res.status(400).json({ success: false, message: INVALID_CODE_MESSAGE });
    }

    const resetToken = generateResetToken();
    user.resetTokenHash = hashValue(resetToken);
    user.resetTokenExpires = new Date(Date.now() + RESET_TOKEN_MINUTES * 60 * 1000);
    user.resetCodeHash = undefined;
    user.resetCodeExpires = undefined;
    user.resetCodeAttempts = 0;
    await user.save();

    return res.status(200).json({ success: true, message: 'Code verified.', resetToken });
  } catch (error) {
    console.error('Verify reset code failed:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { resetToken, password } = req.body;

    if (typeof resetToken !== 'string' || !/^[a-f0-9]{64}$/.test(resetToken)) {
      return res.status(400).json({
        success: false,
        message: 'This reset session has expired. Please start again.',
      });
    }

    const passwordError = passwordProblem(password);
    if (passwordError) {
      return res.status(400).json({
        success: false,
        message: passwordError,
        errors: { password: passwordError },
      });
    }

    const user = await User.findOneAndUpdate(
      { resetTokenHash: hashValue(resetToken), resetTokenExpires: { $gt: new Date() } },
      { $unset: { resetTokenHash: 1, resetTokenExpires: 1 } }
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'This reset session has expired. Please start again.',
      });
    }

    user.password = password;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Your password was reset. Sign in with your new password.',
    });
  } catch (error) {
    console.error('Reset password failed:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

module.exports = { registerUser, loginUser, getCurrentUser, forgotPassword, verifyResetCode, resetPassword };