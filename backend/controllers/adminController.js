const User = require('../models/User');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Claim = require('../models/Claim');
const Category = require('../models/Category');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const ApiFeatures = require('../utils/apiFeatures');

// @desc    List users with pagination/search
// @route   GET /api/admin/users
const getUsers = asyncHandler(async (req, res) => {
  const baseQuery = User.find();
  const features = new ApiFeatures(baseQuery, req.query).filter(['role', 'isActive']).sort().paginate();

  const [users, total] = await Promise.all([features.query, User.countDocuments(features.filters)]);

  return new ApiResponse(200, { users: users.map((u) => u.toSafeObject ? u.toSafeObject() : u) }, 'Users fetched', {
    page: features.page,
    limit: features.limit,
    total,
    totalPages: Math.ceil(total / features.limit),
  }).send(res);
});

// @desc    Activate / deactivate a user account
// @route   PUT /api/admin/users/:id/status
const setUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  user.isActive = !!isActive;
  await user.save({ validateBeforeSave: false });

  return new ApiResponse(200, { user: user.toSafeObject() }, `User ${isActive ? 'activated' : 'deactivated'}`).send(
    res
  );
});

// @desc    Change a user's role
// @route   PUT /api/admin/users/:id/role
const setUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['admin', 'user'].includes(role)) throw ApiError.badRequest("Role must be 'admin' or 'user'");

  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  user.role = role;
  await user.save({ validateBeforeSave: false });

  return new ApiResponse(200, { user: user.toSafeObject() }, 'User role updated').send(res);
});

// @desc    Soft-delete a user account
// @route   DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  await user.softDelete();
  return new ApiResponse(200, null, 'User account deleted').send(res);
});

// @desc    Delete a fake / inappropriate lost or found report
// @route   DELETE /api/admin/reports/:itemType/:id
const deleteReport = asyncHandler(async (req, res) => {
  const { itemType, id } = req.params;
  const Model = itemType === 'lost' ? LostItem : itemType === 'found' ? FoundItem : null;
  if (!Model) throw ApiError.badRequest("itemType must be 'lost' or 'found'");

  const item = await Model.findById(id);
  if (!item) throw ApiError.notFound('Report not found');

  await item.softDelete();

  await AuditLog.create({
    actor: req.user._id,
    action: 'delete',
    entityType: itemType === 'lost' ? 'LostItem' : 'FoundItem',
    entityId: item._id,
    description: `Report removed by admin: ${item.title}`,
  });

  return new ApiResponse(200, null, 'Report deleted').send(res);
});

// @desc    Dashboard summary cards + chart data
// @route   GET /api/admin/analytics/dashboard
const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalLost, totalFound, resolvedLost, resolvedFound, pendingClaims, totalUsers] = await Promise.all([
    LostItem.countDocuments(),
    FoundItem.countDocuments(),
    LostItem.countDocuments({ status: 'resolved' }),
    FoundItem.countDocuments({ status: 'resolved' }),
    Claim.countDocuments({ status: { $in: ['pending', 'admin_verified'] } }),
    User.countDocuments(),
  ]);

  const [lostByCategory, foundByCategory, claimsByStatus, monthlyLost, monthlyFound] = await Promise.all([
    LostItem.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      { $project: { name: { $ifNull: ['$category.name', 'Uncategorized'] }, count: 1, _id: 0 } },
    ]),
    FoundItem.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      { $project: { name: { $ifNull: ['$category.name', 'Uncategorized'] }, count: 1, _id: 0 } },
    ]),
    Claim.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    LostItem.aggregate([
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    FoundItem.aggregate([
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
  ]);

  const recentActivity = await AuditLog.find().sort('-createdAt').limit(15).populate('actor', 'name avatar');

  return new ApiResponse(
    200,
    {
      cards: {
        totalLost,
        totalFound,
        resolved: resolvedLost + resolvedFound,
        pendingClaims,
        totalUsers,
      },
      charts: {
        lostByCategory,
        foundByCategory,
        claimsByStatus,
        monthlyLost,
        monthlyFound,
      },
      recentActivity,
    },
    'Dashboard analytics fetched'
  ).send(res);
});

// @desc    Raw database statistics (document counts) for the admin panel
// @route   GET /api/admin/analytics/database
const getDatabaseStats = asyncHandler(async (req, res) => {
  const [users, lostItems, foundItems, claims, categories, auditLogs] = await Promise.all([
    User.estimatedDocumentCount(),
    LostItem.estimatedDocumentCount(),
    FoundItem.estimatedDocumentCount(),
    Claim.estimatedDocumentCount(),
    Category.estimatedDocumentCount(),
    AuditLog.estimatedDocumentCount(),
  ]);

  return new ApiResponse(
    200,
    { users, lostItems, foundItems, claims, categories, auditLogs },
    'Database statistics fetched'
  ).send(res);
});

// @desc    Export lost/found reports as CSV
// @route   GET /api/admin/reports/export?type=lost|found
const exportReportsCsv = asyncHandler(async (req, res) => {
  const { type = 'lost' } = req.query;
  const Model = type === 'found' ? FoundItem : LostItem;
  const dateField = type === 'found' ? 'dateFound' : 'dateLost';

  const items = await Model.find().populate('category', 'name').populate('reportedBy', 'name email').lean();

  const header = ['ID', 'Title', 'Category', 'Status', 'Reported By', 'Date', 'Location', 'Created At'];
  const rows = items.map((item) => [
    item._id,
    item.title,
    item.category?.name || '',
    item.status,
    item.reportedBy?.name || '',
    new Date(item[dateField]).toISOString().split('T')[0],
    item.location?.address || '',
    new Date(item.createdAt).toISOString(),
  ]);

  const escapeCsv = (val) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${type}-items-export.csv"`);
  return res.status(200).send(csv);
});

module.exports = {
  getUsers,
  setUserStatus,
  setUserRole,
  deleteUser,
  deleteReport,
  getDashboardStats,
  getDatabaseStats,
  exportReportsCsv,
};
