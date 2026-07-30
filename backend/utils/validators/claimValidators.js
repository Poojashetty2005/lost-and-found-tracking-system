const { body } = require('express-validator');

const createClaimValidator = [
  body('itemType').isIn(['LostItem', 'FoundItem']).withMessage('itemType must be LostItem or FoundItem'),
  body('item').isMongoId().withMessage('A valid item id is required'),
  body('proofDescription')
    .trim()
    .notEmpty()
    .withMessage('Proof description is required to support your claim')
    .isLength({ max: 1500 }),
];

const decisionValidator = [
  body('note').optional({ checkFalsy: true }).isLength({ max: 1000 }),
];

module.exports = { createClaimValidator, decisionValidator };
