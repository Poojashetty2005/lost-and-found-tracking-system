const Category = require('../models/Category');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// @desc    Get all active categories
// @route   GET /api/categories
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort('name');
  return new ApiResponse(200, { categories }, 'Categories fetched').send(res);
});

// @desc    Create a category
// @route   POST /api/categories (admin)
const createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon } = req.body;

  const exists = await Category.findOne({ name: new RegExp(`^${name}$`, 'i') });
  if (exists) throw ApiError.conflict('A category with this name already exists');

  const category = await Category.create({
    name,
    description,
    icon,
    createdBy: req.user._id,
  });

  return new ApiResponse(201, { category }, 'Category created').send(res);
});

// @desc    Update a category
// @route   PUT /api/categories/:id (admin)
const updateCategory = asyncHandler(async (req, res) => {
  const { name, description, icon, isActive } = req.body;

  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');

  if (name !== undefined) category.name = name;
  if (description !== undefined) category.description = description;
  if (icon !== undefined) category.icon = icon;
  if (isActive !== undefined) category.isActive = isActive;

  await category.save();
  return new ApiResponse(200, { category }, 'Category updated').send(res);
});

// @desc    Delete (soft) a category
// @route   DELETE /api/categories/:id (admin)
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');

  const [lostCount, foundCount] = await Promise.all([
    LostItem.countDocuments({ category: category._id }),
    FoundItem.countDocuments({ category: category._id }),
  ]);

  if (lostCount + foundCount > 0) {
    category.isActive = false;
    await category.save();
    return new ApiResponse(
      200,
      { category },
      'Category is in use by existing reports and was deactivated instead of deleted'
    ).send(res);
  }

  category.isDeleted = true;
  category.deletedAt = new Date();
  await category.save({ validateBeforeSave: false });

  return new ApiResponse(200, null, 'Category deleted').send(res);
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
