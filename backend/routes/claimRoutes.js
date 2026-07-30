const express = require('express');
const {
  createClaim,
  getClaims,
  getClaimById,
  verifyClaim,
  ownerDecision,
  getMyClaims,
  getClaimsOnMyItems,
} = require('../controllers/claimController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { createClaimValidator, decisionValidator } = require('../utils/validators/claimValidators');

const router = express.Router();

router.get('/my/submitted', protect, getMyClaims);
router.get('/my/received', protect, getClaimsOnMyItems);

router
  .route('/')
  .get(protect, authorize('admin'), getClaims)
  .post(protect, upload.array('proofImages', 4), createClaimValidator, validate, createClaim);

router.get('/:id', protect, getClaimById);
router.put('/:id/verify', protect, authorize('admin'), decisionValidator, validate, verifyClaim);
router.put('/:id/decision', protect, decisionValidator, validate, ownerDecision);

module.exports = router;
