const { body } = require('express-validator');

const updateProfileValidator = [
  body('name').optional({ checkFalsy: true }).trim().isLength({ min: 2, max: 60 }),
  body('phone').optional({ checkFalsy: true }).isMobilePhone('any'),
];

const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters')
    .matches(/\d/)
    .withMessage('New password must contain at least one number'),
];

const toggleBookmarkValidator = [
  body('itemType').isIn(['LostItem', 'FoundItem']),
  body('itemId').isMongoId(),
];

module.exports = { updateProfileValidator, changePasswordValidator, toggleBookmarkValidator };
