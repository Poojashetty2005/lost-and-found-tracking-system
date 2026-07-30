const { body } = require('express-validator');

const lostItemValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 3, max: 120 }),
  body('category').isMongoId().withMessage('A valid category is required'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 2000 }),
  body('dateLost').isISO8601().withMessage('A valid date lost is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('reward').optional({ checkFalsy: true }).isFloat({ min: 0 }),
  body('brand').optional({ checkFalsy: true }).isLength({ max: 60 }),
  body('color').optional({ checkFalsy: true }).isLength({ max: 30 }),
  body('uniqueMarks').optional({ checkFalsy: true }).isLength({ max: 500 }),
];

const foundItemValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 3, max: 120 }),
  body('category').isMongoId().withMessage('A valid category is required'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 2000 }),
  body('dateFound').isISO8601().withMessage('A valid date found is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('currentHolder').trim().notEmpty().withMessage('Current holder / location is required'),
  body('brand').optional({ checkFalsy: true }).isLength({ max: 60 }),
  body('color').optional({ checkFalsy: true }).isLength({ max: 30 }),
];

module.exports = { lostItemValidator, foundItemValidator };
