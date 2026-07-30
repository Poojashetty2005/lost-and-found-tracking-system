const mongoose = require('mongoose');

const lostItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    dateLost: {
      type: Date,
      required: [true, 'Date lost is required'],
      validate: {
        validator: (v) => v <= new Date(),
        message: 'Date lost cannot be in the future',
      },
    },
    location: {
      address: { type: String, required: [true, 'Location is required'], trim: true },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    reward: {
      type: Number,
      min: [0, 'Reward cannot be negative'],
      default: 0,
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],
    brand: { type: String, trim: true, maxlength: 60 },
    color: { type: String, trim: true, maxlength: 30 },
    uniqueMarks: {
      type: String,
      trim: true,
      maxlength: [500, 'Unique marks cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: ['open', 'claimed', 'resolved', 'closed'],
      default: 'open',
      index: true,
    },
    ownerContactHidden: {
      type: Boolean,
      default: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    bookmarkCount: {
      type: Number,
      default: 0,
    },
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

lostItemSchema.index({ title: 'text', description: 'text', brand: 'text', color: 'text' });
lostItemSchema.index({ category: 1, status: 1 });
lostItemSchema.index({ createdAt: -1 });
lostItemSchema.index({ 'location.coordinates': '2dsphere' });

lostItemSchema.pre(/^find/, function excludeDeleted(next) {
  if (this.getQuery().isDeleted === undefined) {
    this.where({ isDeleted: { $ne: true } });
  }
  next();
});

lostItemSchema.methods.softDelete = async function softDelete() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  await this.save({ validateBeforeSave: false });
};

module.exports = mongoose.model('LostItem', lostItemSchema);
