const { body } = require('express-validator');
const { EXPENSE_CATEGORIES } = require('../utils/constants');

exports.budgetRules = [
  body('category').isIn(EXPENSE_CATEGORIES).withMessage('Choose a valid expense category'),
  body('amount').isFloat({ gt: 0, max: 1000000000 }).withMessage('Budget amount must be greater than 0'),
  body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be 1-12'),
  body('year').isInt({ min: 2000, max: 2100 }).withMessage('Year must be between 2000 and 2100'),
];
