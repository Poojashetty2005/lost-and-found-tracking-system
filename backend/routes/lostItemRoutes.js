const express = require('express');
const {
  createLostItem,
  getLostItems,
  getLostItemById,
  updateLostItem,
  deleteLostItem,
  deleteLostItemImage,
  getLostItemMatches,
  getMyLostItems,
} = require('../controllers/lostItemController');
const { protect, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { lostItemValidator } = require('../utils/validators/itemValidators');

const router = express.Router();

router.get('/my/reports', protect, getMyLostItems);
router
  .route('/')
  .get(optionalAuth, getLostItems)
  .post(protect, upload.array('images', 6), lostItemValidator, validate, createLostItem);

router
  .route('/:id')
  .get(optionalAuth, getLostItemById)
  .put(protect, upload.array('images', 6), updateLostItem)
  .delete(protect, deleteLostItem);

router.delete('/:id/images/:publicId', protect, deleteLostItemImage);
router.get('/:id/matches', protect, getLostItemMatches);

module.exports = router;
