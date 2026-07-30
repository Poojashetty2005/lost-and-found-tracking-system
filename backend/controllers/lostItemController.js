const LostItem = require('../models/LostItem');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const ApiFeatures = require('../utils/apiFeatures');
const { uploadMultiple, deleteMultiple } = require('../services/uploadService');
const { findMatches } = require('../services/matchingService');

/** Multipart form fields arrive as strings; location is sent as JSON. */
const parseLocation = (location) => {
  if (!location) return undefined;
  if (typeof location === 'object') return location;
  try {
    return JSON.parse(location);
  } catch {
    return { address: location };
  }
};

// @desc    Create a lost item report
// @route   POST /api/lost-items
const createLostItem = asyncHandler(async (req, res) => {
  const images = await uploadMultiple(req.files, 'lost-and-found/lost-items');

  const item = await LostItem.create({
    ...req.body,
    location: parseLocation(req.body.location),
    images,
    reportedBy: req.user._id,
  });

  await AuditLog.create({
    actor: req.user._id,
    action: 'create',
    entityType: 'LostItem',
    entityId: item._id,
    description: `Lost item reported: ${item.title}`,
  });

  return new ApiResponse(201, { item }, 'Lost item reported successfully').send(res);
});

// @desc    Get lost items with filters, search, sort, pagination
// @route   GET /api/lost-items
const getLostItems = asyncHandler(async (req, res) => {
  const baseQuery = LostItem.find().populate('category', 'name icon').populate('reportedBy', 'name avatar');

  const features = new ApiFeatures(baseQuery, req.query)
    .filter(['category', 'status', 'color', 'brand'])
    .search(['title', 'description', 'brand', 'color'])
    .dateRange('dateLost')
    .sort()
    .paginate();

  const [items, total] = await Promise.all([
    features.query,
    LostItem.countDocuments(features.filters),
  ]);

  return new ApiResponse(200, { items }, 'Lost items fetched', {
    page: features.page,
    limit: features.limit,
    total,
    totalPages: Math.ceil(total / features.limit),
  }).send(res);
});

// @desc    Get a single lost item by id
// @route   GET /api/lost-items/:id
const getLostItemById = asyncHandler(async (req, res) => {
  const item = await LostItem.findById(req.params.id)
    .populate('category', 'name icon')
    .populate('reportedBy', 'name avatar');

  if (!item) throw ApiError.notFound('Lost item not found');

  item.views += 1;
  await item.save({ validateBeforeSave: false });

  // Hide contact info of the reporter unless the viewer owns it or is admin
  const responseItem = item.toObject();
  const isOwnerOrAdmin =
    req.user && (req.user.role === 'admin' || String(item.reportedBy._id) === String(req.user._id));
  if (item.ownerContactHidden && !isOwnerOrAdmin) {
    delete responseItem.reportedBy.email;
    delete responseItem.reportedBy.phone;
  }

  return new ApiResponse(200, { item: responseItem }, 'Lost item fetched').send(res);
});

// @desc    Update own lost item report
// @route   PUT /api/lost-items/:id
const updateLostItem = asyncHandler(async (req, res) => {
  const item = await LostItem.findById(req.params.id);
  if (!item) throw ApiError.notFound('Lost item not found');

  const isOwner = String(item.reportedBy) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to edit this report');
  }

  const editableFields = [
    'title',
    'category',
    'description',
    'dateLost',
    'reward',
    'brand',
    'color',
    'uniqueMarks',
    'status',
    'ownerContactHidden',
  ];
  editableFields.forEach((field) => {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  });
  if (req.body.location) item.location = parseLocation(req.body.location);

  if (req.files?.length) {
    const newImages = await uploadMultiple(req.files, 'lost-and-found/lost-items');
    item.images.push(...newImages);
  }

  await item.save();

  await AuditLog.create({
    actor: req.user._id,
    action: 'update',
    entityType: 'LostItem',
    entityId: item._id,
    description: `Lost item updated: ${item.title}`,
  });

  return new ApiResponse(200, { item }, 'Lost item updated').send(res);
});

// @desc    Delete (soft) own lost item report
// @route   DELETE /api/lost-items/:id
const deleteLostItem = asyncHandler(async (req, res) => {
  const item = await LostItem.findById(req.params.id);
  if (!item) throw ApiError.notFound('Lost item not found');

  const isOwner = String(item.reportedBy) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to delete this report');
  }

  await item.softDelete();

  await AuditLog.create({
    actor: req.user._id,
    action: 'delete',
    entityType: 'LostItem',
    entityId: item._id,
    description: `Lost item deleted: ${item.title}`,
  });

  return new ApiResponse(200, null, 'Lost item deleted').send(res);
});

// @desc    Remove a single image from a lost item
// @route   DELETE /api/lost-items/:id/images/:publicId
const deleteLostItemImage = asyncHandler(async (req, res) => {
  const item = await LostItem.findById(req.params.id);
  if (!item) throw ApiError.notFound('Lost item not found');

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

// @desc    Suggest matching found items for a lost item using cosine similarity
// @route   GET /api/lost-items/:id/matches
const getLostItemMatches = asyncHandler(async (req, res) => {
  const item = await LostItem.findById(req.params.id).lean();
  if (!item) throw ApiError.notFound('Lost item not found');

  const matches = await findMatches(item, 'LostItem');
  return new ApiResponse(200, { matches }, 'Potential matches fetched').send(res);
});

// @desc    Get current user's lost item reports
// @route   GET /api/lost-items/my/reports
const getMyLostItems = asyncHandler(async (req, res) => {
  const items = await LostItem.find({ reportedBy: req.user._id })
    .populate('category', 'name icon')
    .sort('-createdAt');
  return new ApiResponse(200, { items }, "User's lost items fetched").send(res);
});

module.exports = {
  createLostItem,
  getLostItems,
  getLostItemById,
  updateLostItem,
  deleteLostItem,
  deleteLostItemImage,
  getLostItemMatches,
  getMyLostItems,
};
