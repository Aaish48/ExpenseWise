const INCOME_CATEGORIES = ['Salary', 'Freelancing', 'Business', 'Investments', 'Other Income'];
const EXPENSE_CATEGORIES = [
  'Food', 'Shopping', 'Transportation', 'Education', 'Entertainment',
  'Healthcare', 'Bills', 'Rent', 'Other',
];
const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

module.exports = { INCOME_CATEGORIES, EXPENSE_CATEGORIES, ALL_CATEGORIES };
