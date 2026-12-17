const { param, query } = require('express-validator');

exports.idRule = [param('id').isMongoId().withMessage('Invalid ID')];

// Optional ?month=&year= used by dashboard and budget endpoints.
exports.periodRules = [
  query('month').optional({ values: 'falsy' }).isInt({ min: 1, max: 12 }).withMessage('month must be 1-12'),
  query('year').optional({ values: 'falsy' }).isInt({ min: 2000, max: 2100 }).withMessage('year must be 2000-2100'),
];
