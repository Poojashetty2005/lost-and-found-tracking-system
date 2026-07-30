const { body } = require('express-validator');

const categoryValidator = [
  body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 40 }),
  body('description').optional({ checkFalsy: true }).isLength({ max: 200 }),
  body('icon').optional({ checkFalsy: true }).isString(),
];

module.exports = { categoryValidator };
