const express = require('express');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { categoryValidator } = require('../utils/validators/categoryValidators');

const router = express.Router();

router.get('/', getCategories);
router.post('/', protect, authorize('admin'), categoryValidator, validate, createCategory);
router.put('/:id', protect, authorize('admin'), categoryValidator, validate, updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;
