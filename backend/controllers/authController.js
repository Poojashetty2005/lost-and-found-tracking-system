const crypto = require('crypto');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  cookieOptions,
} = require('../services/tokenService');
const { sendPasswordResetEmail, sendWelcomeEmail } = require('../services/emailService');

const issueTokensAndRespond = async (user, res, statusCode, message, rememberMe = false) => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshToken = refreshToken;
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  res
    .cookie('token', accessToken, cookieOptions(rememberMe))
    .cookie('refreshToken', refreshToken, { ...cookieOptions(true), path: '/api/auth/refresh' });

  return new ApiResponse(
    statusCode,
    { user: user.toSafeObject(), accessToken },
    message
  ).send(res);
};

// @desc    Register a new user
// @route   POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const user = await User.create({ name, email, password, phone });

  await AuditLog.create({
    actor: user._id,
    action: 'create',
    entityType: 'User',
    entityId: user._id,
    description: 'User registered',
  });

  sendWelcomeEmail(user.email, user.name).catch((err) =>
    console.error('Welcome email failed:', err.message)
  );

  await issueTokensAndRespond(user, res, 201, 'Registration successful');
});

// @desc    Login user
// @route   POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('Your account has been deactivated. Contact support.');
  }

  await AuditLog.create({
    actor: user._id,
    action: 'login',
    entityType: 'User',
    entityId: user._id,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });

  await issueTokensAndRespond(user, res, 200, 'Login successful', !!rememberMe);
});

// @desc    Logout user
// @route   POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    req.user.refreshToken = undefined;
    await req.user.save({ validateBeforeSave: false });
    await AuditLog.create({
      actor: req.user._id,
      action: 'logout',
      entityType: 'User',
      entityId: req.user._id,
    });
  }

  res
    .clearCookie('token')
    .clearCookie('refreshToken', { path: '/api/auth/refresh' });

  return new ApiResponse(200, null, 'Logged out successfully').send(res);
});

// @desc    Request a password reset email
// @route   POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  // Always respond the same way to avoid leaking which emails are registered
  const genericMessage = 'If an account with that email exists, a reset link has been sent';

  if (!user) {
    return new ApiResponse(200, null, genericMessage).send(res);
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  try {
    await sendPasswordResetEmail(user.email, resetUrl, user.name);
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    throw ApiError.internal('Failed to send password reset email. Please try again later.');
  }

  return new ApiResponse(200, null, genericMessage).send(res);
});

// @desc    Reset password using token from email
// @route   POST /api/auth/reset-password/:token
const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select('+password');

  if (!user) {
    throw ApiError.badRequest('Password reset token is invalid or has expired');
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  await issueTokensAndRespond(user, res, 200, 'Password reset successful');
});

// @desc    Get currently authenticated user
// @route   GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  return new ApiResponse(200, { user: req.user.toSafeObject() }, 'Current user fetched').send(res);
});

// @desc    Refresh access token using refresh token cookie
// @route   POST /api/auth/refresh
const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw ApiError.unauthorized('No refresh token provided');

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch (err) {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    throw ApiError.unauthorized('Refresh token no longer valid');
  }

  const accessToken = generateAccessToken(user._id);
  res.cookie('token', accessToken, cookieOptions(true));

  return new ApiResponse(200, { accessToken }, 'Token refreshed').send(res);
});

module.exports = {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
  refresh,
};
