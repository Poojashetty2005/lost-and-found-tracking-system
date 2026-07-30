const Claim = require('../models/Claim');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const ApiFeatures = require('../utils/apiFeatures');
const { uploadMultiple } = require('../services/uploadService');
const { createNotification } = require('../services/notificationService');
const { sendClaimUpdateEmail } = require('../services/emailService');

const ItemModel = { LostItem, FoundItem };

// @desc    Create a claim on a lost or found item
// @route   POST /api/claims
const createClaim = asyncHandler(async (req, res) => {
  const { itemType, item: itemId, proofDescription } = req.body;

  const Model = ItemModel[itemType];
  const item = await Model.findById(itemId);
  if (!item) throw ApiError.notFound('Item not found');

  if (String(item.reportedBy) === String(req.user._id)) {
    throw ApiError.badRequest('You cannot claim your own report');
  }

  if (item.status !== 'open') {
    throw ApiError.badRequest('This item is no longer open for claims');
  }

  const existingClaim = await Claim.findOne({
    item: itemId,
    claimant: req.user._id,
    status: { $in: ['pending', 'admin_verified'] },
  });
  if (existingClaim) throw ApiError.conflict('You already have an active claim on this item');

  const proofImages = await uploadMultiple(req.files, 'lost-and-found/claims');

  const claim = await Claim.create({
    itemType,
    item: itemId,
    claimant: req.user._id,
    itemOwner: item.reportedBy,
    proofDescription,
    proofImages,
    history: [{ status: 'pending', note: 'Claim submitted', changedBy: req.user._id }],
  });

  item.status = 'claimed';
  await item.save({ validateBeforeSave: false });

  await createNotification({
    recipient: item.reportedBy,
    sender: req.user._id,
    type: 'claim_created',
    title: 'New claim on your item',
    message: `${req.user.name} submitted a claim for "${item.title}"`,
    link: `/claims/${claim._id}`,
    relatedEntity: { entityType: 'Claim', entityId: claim._id },
  });

  await AuditLog.create({
    actor: req.user._id,
    action: 'create',
    entityType: 'Claim',
    entityId: claim._id,
    description: `Claim created for ${itemType} "${item.title}"`,
  });

  return new ApiResponse(201, { claim }, 'Claim submitted successfully').send(res);
});

// @desc    Get all claims (admin) with filters
// @route   GET /api/claims
const getClaims = asyncHandler(async (req, res) => {
  const baseQuery = Claim.find()
    .populate('claimant', 'name email avatar')
    .populate('itemOwner', 'name email avatar')
    .populate('item');

  const features = new ApiFeatures(baseQuery, req.query).filter(['status', 'itemType']).sort().paginate();

  const [claims, total] = await Promise.all([features.query, Claim.countDocuments(features.filters)]);

  return new ApiResponse(200, { claims }, 'Claims fetched', {
    page: features.page,
    limit: features.limit,
    total,
    totalPages: Math.ceil(total / features.limit),
  }).send(res);
});

// @desc    Get a single claim (participants or admin only)
// @route   GET /api/claims/:id
const getClaimById = asyncHandler(async (req, res) => {
  const claim = await Claim.findById(req.params.id)
    .populate('claimant', 'name email avatar')
    .populate('itemOwner', 'name email avatar')
    .populate('item');

  if (!claim) throw ApiError.notFound('Claim not found');

  const isParticipant =
    String(claim.claimant._id) === String(req.user._id) || String(claim.itemOwner._id) === String(req.user._id);
  if (!isParticipant && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not authorized to view this claim');
  }

  return new ApiResponse(200, { claim }, 'Claim fetched').send(res);
});

// @desc    Admin verifies a pending claim, forwarding it to the item owner
// @route   PUT /api/claims/:id/verify
const verifyClaim = asyncHandler(async (req, res) => {
  const claim = await Claim.findById(req.params.id).populate('claimant').populate('item');
  if (!claim) throw ApiError.notFound('Claim not found');
  if (claim.status !== 'pending') throw ApiError.badRequest('Only pending claims can be verified');

  claim.status = 'admin_verified';
  claim.adminVerifiedBy = req.user._id;
  claim.adminNotes = req.body.note || '';
  claim.pushHistory('admin_verified', req.body.note, req.user._id);
  await claim.save();

  await createNotification({
    recipient: claim.itemOwner,
    sender: req.user._id,
    type: 'claim_verified',
    title: 'A claim was verified by admin',
    message: `An admin verified a claim on your item. Please review and decide.`,
    link: `/claims/${claim._id}`,
    relatedEntity: { entityType: 'Claim', entityId: claim._id },
  });

  sendClaimUpdateEmail(claim.claimant.email, claim.claimant.name, claim.item?.title || 'your item', 'admin_verified').catch(
    (err) => console.error('Claim email failed:', err.message)
  );

  return new ApiResponse(200, { claim }, 'Claim verified and forwarded to item owner').send(res);
});

// @desc    Item owner approves or rejects a verified claim
// @route   PUT /api/claims/:id/decision
const ownerDecision = asyncHandler(async (req, res) => {
  const { decision, note } = req.body; // decision: 'approved' | 'rejected'
  if (!['approved', 'rejected'].includes(decision)) {
    throw ApiError.badRequest("Decision must be 'approved' or 'rejected'");
  }

  const claim = await Claim.findById(req.params.id).populate('claimant').populate('item');
  if (!claim) throw ApiError.notFound('Claim not found');

  if (String(claim.itemOwner) !== String(req.user._id) && req.user.role !== 'admin') {
    throw ApiError.forbidden('Only the item owner can decide on this claim');
  }
  if (claim.status !== 'admin_verified') {
    throw ApiError.badRequest('This claim must be admin-verified before a decision can be made');
  }

  claim.status = decision;
  claim.ownerDecisionNote = note || '';
  claim.resolvedAt = new Date();
  claim.pushHistory(decision, note, req.user._id);
  await claim.save();

  const Model = ItemModel[claim.itemType];
  const item = await Model.findById(claim.item);
  if (item) {
    item.status = decision === 'approved' ? 'resolved' : 'open';
    await item.save({ validateBeforeSave: false });
  }

  await createNotification({
    recipient: claim.claimant._id,
    sender: req.user._id,
    type: decision === 'approved' ? 'claim_approved' : 'claim_rejected',
    title: `Your claim was ${decision}`,
    message:
      decision === 'approved'
        ? `Your claim for "${claim.item?.title}" was approved. Coordinate with the owner for handover.`
        : `Your claim for "${claim.item?.title}" was rejected.`,
    link: `/claims/${claim._id}`,
    relatedEntity: { entityType: 'Claim', entityId: claim._id },
  });

  sendClaimUpdateEmail(claim.claimant.email, claim.claimant.name, claim.item?.title || 'the item', decision).catch((err) =>
    console.error('Claim email failed:', err.message)
  );

  await AuditLog.create({
    actor: req.user._id,
    action: decision === 'approved' ? 'claim_approve' : 'claim_reject',
    entityType: 'Claim',
    entityId: claim._id,
    description: `Claim ${decision} for ${claim.itemType} "${claim.item?.title}"`,
  });

  return new ApiResponse(200, { claim }, `Claim ${decision}`).send(res);
});

// @desc    Get claims submitted by the current user
// @route   GET /api/claims/my/submitted
const getMyClaims = asyncHandler(async (req, res) => {
  const claims = await Claim.find({ claimant: req.user._id }).populate('item').sort('-createdAt');
  return new ApiResponse(200, { claims }, 'Your claims fetched').send(res);
});

// @desc    Get claims made on items the current user reported
// @route   GET /api/claims/my/received
const getClaimsOnMyItems = asyncHandler(async (req, res) => {
  const claims = await Claim.find({ itemOwner: req.user._id })
    .populate('claimant', 'name avatar')
    .populate('item')
    .sort('-createdAt');
  return new ApiResponse(200, { claims }, 'Claims on your items fetched').send(res);
});

module.exports = {
  createClaim,
  getClaims,
  getClaimById,
  verifyClaim,
  ownerDecision,
  getMyClaims,
  getClaimsOnMyItems,
};
