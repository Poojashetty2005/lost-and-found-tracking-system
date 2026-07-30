const QRCode = require('qrcode');
const FoundItem = require('../models/FoundItem');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const ApiFeatures = require('../utils/apiFeatures');
const { uploadMultiple, deleteMultiple } = require('../services/uploadService');
const { findMatches } = require('../services/matchingService');

const parseLocation = (location) => {
  if (!location) return undefined;
  if (typeof location === 'object') return location;
  try {
    return JSON.parse(location);
  } catch {
    return { address: location };
  }
};

// @desc    Create a found item report (auto-generates a QR code linking to it)
// @route   POST /api/found-items
const createFoundItem = asyncHandler(async (req, res) => {
  const images = await uploadMultiple(req.files, 'lost-and-found/found-items');

  const item = await FoundItem.create({
    ...req.body,
    location: parseLocation(req.body.location),
    images,
    reportedBy: req.user._id,
  });

  const itemUrl = `${process.env.CLIENT_URL}/found-items/${item._id}`;
  item.qrCode = await QRCode.toDataURL(itemUrl, { width: 300, margin: 1 });
  await item.save({ validateBeforeSave: false });

  await AuditLog.create({
    actor: req.user._id,
    action: 'create',
    entityType: 'FoundItem',
    entityId: item._id,
    description: `Found item reported: ${item.title}`,
  });

  return new ApiResponse(201, { item }, 'Found item reported successfully').send(res);
});

// @desc    Get found items with filters, search, sort, pagination
// @route   GET /api/found-items
const getFoundItems = asyncHandler(async (req, res) => {
  const baseQuery = FoundItem.find().populate('category', 'name icon').populate('reportedBy', 'name avatar');

  const features = new ApiFeatures(baseQuery, req.query)
    .filter(['category', 'status', 'color', 'brand'])
    .search(['title', 'description', 'brand', 'color'])
    .dateRange('dateFound')
    .sort()
    .paginate();

  const [items, total] = await Promise.all([
    features.query,
    FoundItem.countDocuments(features.filters),
  ]);

  return new ApiResponse(200, { items }, 'Found items fetched', {
    page: features.page,
    limit: features.limit,
    total,
    totalPages: Math.ceil(total / features.limit),
  }).send(res);
});

// @desc    Get a single found item by id
// @route   GET /api/found-items/:id
const getFoundItemById = asyncHandler(async (req, res) => {
  const item = await FoundItem.findById(req.params.id)
    .populate('category', 'name icon')
    .populate('reportedBy', 'name avatar');

  if (!item) throw ApiError.notFound('Found item not found');

  item.views += 1;
  await item.save({ validateBeforeSave: false });

  return new ApiResponse(200, { item }, 'Found item fetched').send(res);
});

// @desc    Update own found item report
// @route   PUT /api/found-items/:id
const updateFoundItem = asyncHandler(async (req, res) => {
  const item = await FoundItem.findById(req.params.id);
  if (!item) throw ApiError.notFound('Found item not found');

  const isOwner = String(item.reportedBy) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to edit this report');
  }

  const editableFields = [
    'title',
    'category',
    'description',
    'dateFound',
    'currentHolder',
    'brand',
    'color',
    'status',
    'verificationNotes',
  ];
  editableFields.forEach((field) => {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  });
  if (req.body.location) item.location = parseLocation(req.body.location);

  if (req.files?.length) {
    const newImages = await uploadMultiple(req.files, 'lost-and-found/found-items');
    item.images.push(...newImages);
  }

  await item.save();

  await AuditLog.create({
    actor: req.user._id,
    action: 'update',
    entityType: 'FoundItem',
    entityId: item._id,
    description: `Found item updated: ${item.title}`,
  });

  return new ApiResponse(200, { item }, 'Found item updated').send(res);
});

// @desc    Delete (soft) own found item report
// @route   DELETE /api/found-items/:id
const deleteFoundItem = asyncHandler(async (req, res) => {
  const item = await FoundItem.findById(req.params.id);
  if (!item) throw ApiError.notFound('Found item not found');

  const isOwner = String(item.reportedBy) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to delete this report');
  }

  await item.softDelete();

  await AuditLog.create({
    actor: req.user._id,
    action: 'delete',
    entityType: 'FoundItem',
    entityId: item._id,
    description: `Found item deleted: ${item.title}`,
  });

  return new ApiResponse(200, null, 'Found item deleted').send(res);
});

// @desc    Remove a single image from a found item
// @route   DELETE /api/found-items/:id/images/:publicId
const deleteFoundItemImage = asyncHandler(async (req, res) => {
  const item = await FoundItem.findById(req.params.id);
  if (!item) throw ApiError.notFound('Found item not found');

  const isOwner = String(item.reportedBy) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to modify this report');
  }

  const { publicId } = req.params;
  item.images = item.images.filter((img) => img.publicId !== publicId);
  await item.save({ validateBeforeSave: false });
  await deleteMultiple([publicId]);

  return new ApiResponse(200, { item }, 'Image removed').send(res);
});

// @desc    Suggest matching lost items for a found item using cosine similarity
// @route   GET /api/found-items/:id/matches
const getFoundItemMatches = asyncHandler(async (req, res) => {
  const item = await FoundItem.findById(req.params.id).lean();
  if (!item) throw ApiError.notFound('Found item not found');

  const matches = await findMatches(item, 'FoundItem');
  return new ApiResponse(200, { matches }, 'Potential matches fetched').send(res);
});

// @desc    Get current user's found item reports
// @route   GET /api/found-items/my/reports
const getMyFoundItems = asyncHandler(async (req, res) => {
  const items = await FoundItem.find({ reportedBy: req.user._id })
    .populate('category', 'name icon')
    .sort('-createdAt');
  return new ApiResponse(200, { items }, "User's found items fetched").send(res);
});

module.exports = {
  createFoundItem,
  getFoundItems,
  getFoundItemById,
  updateFoundItem,
  deleteFoundItem,
  deleteFoundItemImage,
  getFoundItemMatches,
  getMyFoundItems,
};
