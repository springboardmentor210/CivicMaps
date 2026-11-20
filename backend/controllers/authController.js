const User = require('../models/User');
const generateToken = require('../utils/generateToken');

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

module.exports = { registerUser, loginUser };