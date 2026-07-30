const express = require('express');
const {
  createFoundItem,
  getFoundItems,
  getFoundItemById,
  updateFoundItem,
  deleteFoundItem,
  deleteFoundItemImage,
  getFoundItemMatches,
  getMyFoundItems,
} = require('../controllers/foundItemController');
const { protect, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { foundItemValidator } = require('../utils/validators/itemValidators');

const router = express.Router();

router.get('/my/reports', protect, getMyFoundItems);
router
  .route('/')
  .get(optionalAuth, getFoundItems)
  .post(protect, upload.array('images', 6), foundItemValidator, validate, createFoundItem);

router
  .route('/:id')
  .get(optionalAuth, getFoundItemById)
  .put(protect, upload.array('images', 6), updateFoundItem)
  .delete(protect, deleteFoundItem);

router.delete('/:id/images/:publicId', protect, deleteFoundItemImage);
router.get('/:id/matches', protect, getFoundItemMatches);

module.exports = router;
