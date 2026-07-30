const User = require('../models/User');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { uploadBuffer, deleteImage } = require('../services/uploadService');

// @desc    Update the current user's profile fields
// @route   PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;

  const user = await User.findById(req.user._id);
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  await user.save();

  return new ApiResponse(200, { user: user.toSafeObject() }, 'Profile updated').send(res);
});

// @desc    Upload / replace the current user's avatar
// @route   POST /api/users/avatar
const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image file provided');

  const user = await User.findById(req.user._id);
  const oldPublicId = user.avatar?.publicId;

  const { url, publicId } = await uploadBuffer(req.file.buffer, 'lost-and-found/avatars');
  user.avatar = { url, publicId };
  await user.save({ validateBeforeSave: false });

  if (oldPublicId) deleteImage(oldPublicId).catch(() => {});

  return new ApiResponse(200, { user: user.toSafeObject() }, 'Avatar updated').send(res);
});

// @desc    Change the current user's password
// @route   PUT /api/users/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw ApiError.badRequest('Current password is incorrect');

  user.password = newPassword;
  await user.save();

  return new ApiResponse(200, null, 'Password changed successfully').send(res);
});

// @desc    Toggle a bookmark for a lost or found item
// @route   POST /api/users/bookmarks
const toggleBookmark = asyncHandler(async (req, res) => {
  const { itemType, itemId } = req.body;
  if (!['LostItem', 'FoundItem'].includes(itemType)) {
    throw ApiError.badRequest('itemType must be LostItem or FoundItem');
  }

  const Model = itemType === 'LostItem' ? LostItem : FoundItem;
  const item = await Model.findById(itemId);
  if (!item) throw ApiError.notFound('Item not found');

  const user = await User.findById(req.user._id);
  const existingIndex = user.bookmarks.findIndex(
    (b) => b.itemType === itemType && String(b.itemId) === String(itemId)
  );

  let bookmarked;
  if (existingIndex >= 0) {
    user.bookmarks.splice(existingIndex, 1);
    item.bookmarkCount = Math.max(0, item.bookmarkCount - 1);
    bookmarked = false;
  } else {
    user.bookmarks.push({ itemType, itemId });
    item.bookmarkCount += 1;
    bookmarked = true;
  }

  await Promise.all([user.save({ validateBeforeSave: false }), item.save({ validateBeforeSave: false })]);

  return new ApiResponse(200, { bookmarked }, bookmarked ? 'Item bookmarked' : 'Bookmark removed').send(res);
});

// @desc    Get the current user's bookmarked items
// @route   GET /api/users/bookmarks
const getBookmarks = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).lean();

  const lostIds = user.bookmarks.filter((b) => b.itemType === 'LostItem').map((b) => b.itemId);
  const foundIds = user.bookmarks.filter((b) => b.itemType === 'FoundItem').map((b) => b.itemId);

  const [lostItems, foundItems] = await Promise.all([
    LostItem.find({ _id: { $in: lostIds } }).populate('category', 'name icon'),
    FoundItem.find({ _id: { $in: foundIds } }).populate('category', 'name icon'),
  ]);

  return new ApiResponse(200, { lostItems, foundItems }, 'Bookmarks fetched').send(res);
});

// @desc    Get the current user's recent activity feed
// @route   GET /api/users/activity
const getActivity = asyncHandler(async (req, res) => {
  const activity = await AuditLog.find({ actor: req.user._id }).sort('-createdAt').limit(50);
  return new ApiResponse(200, { activity }, 'Activity history fetched').send(res);
});

module.exports = {
  updateProfile,
  uploadAvatar,
  changePassword,
  toggleBookmark,
  getBookmarks,
  getActivity,
};
