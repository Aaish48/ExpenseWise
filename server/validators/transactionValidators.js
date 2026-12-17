const { body, query } = require('express-validator');
const { INCOME_CATEGORIES, EXPENSE_CATEGORIES, ALL_CATEGORIES } = require('../utils/constants');

exports.transactionRules = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ max: 100 }).withMessage('Title must be at most 100 characters'),
  body('amount').isFloat({ gt: 0, max: 1000000000 }).withMessage('Amount must be a number greater than 0'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').notEmpty().withMessage('Category is required').bail()
    .custom((value, { req }) => {
      const list = req.body.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      if (!list.includes(value)) throw new Error(`"${value}" is not a valid ${req.body.type} category`);
      return true;
    }),
  body('date').notEmpty().withMessage('Date is required').bail().isISO8601().withMessage('Date must be a valid date'),
  body('description').optional({ values: 'null' }).isString().isLength({ max: 500 })
    .withMessage('Description must be at most 500 characters'),
];

const opt = { values: 'falsy' };
exports.listRules = [
  query('page').optional(opt).isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit').optional(opt).isInt({ min: 1, max: 100 }).withMessage('limit must be 1-100'),
  query('type').optional(opt).isIn(['income', 'expense']).withMessage('type must be income or expense'),
  query('category').optional(opt).isIn(ALL_CATEGORIES).withMessage('Invalid category'),
  query('startDate').optional(opt).isISO8601().withMessage('startDate must be a valid date'),
  query('endDate').optional(opt).isISO8601().withMessage('endDate must be a valid date'),
  query('sortBy').optional(opt).isIn(['date', 'amount', 'createdAt']).withMessage('Invalid sortBy'),
  query('order').optional(opt).isIn(['asc', 'desc']).withMessage('order must be asc or desc'),
];
