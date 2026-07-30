const mongoose = require('mongoose');

const historyEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'admin_verified', 'approved', 'rejected'],
      required: true,
    },
    note: { type: String, trim: true, maxlength: 500 },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const claimSchema = new mongoose.Schema(
  {
    itemType: {
      type: String,
      enum: ['LostItem', 'FoundItem'],
      required: true,
    },
    item: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'itemType',
      index: true,
    },
    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    itemOwner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    proofDescription: {
      type: String,
      required: [true, 'Proof description is required to support your claim'],
      trim: true,
      maxlength: [1500, 'Proof description cannot exceed 1500 characters'],
    },
    proofImages: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],
    status: {
      type: String,
      enum: ['pending', 'admin_verified', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    adminVerifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    ownerDecisionNote: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    history: [historyEntrySchema],
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
    deletedAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  { timestamps: true }
);

claimSchema.index({ item: 1, claimant: 1 });
claimSchema.index({ createdAt: -1 });

claimSchema.pre(/^find/, function excludeDeleted(next) {
  if (this.getQuery().isDeleted === undefined) {
    this.where({ isDeleted: { $ne: true } });
  }
  next();
});

claimSchema.methods.pushHistory = function pushHistory(status, note, changedBy) {
  this.history.push({ status, note, changedBy, changedAt: new Date() });
};

module.exports = mongoose.model('Claim', claimSchema);
