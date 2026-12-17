const mongoose = require('mongoose');
const { INCOME_CATEGORIES, EXPENSE_CATEGORIES, ALL_CATEGORIES } = require('../utils/constants');

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 100 },
    amount: { type: Number, required: [true, 'Amount is required'], min: [0.01, 'Amount must be greater than 0'] },
    type: { type: String, required: true, enum: ['income', 'expense'] },
    category: { type: String, required: [true, 'Category is required'], enum: ALL_CATEGORIES },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    date: { type: Date, required: [true, 'Date is required'], default: Date.now },
  },
  { timestamps: true }
);

// Indexes: every query is scoped by user, then usually sorted/filtered by date, type or category.
transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, category: 1 });

// An income transaction must use an income category (and the same for expenses).
transactionSchema.pre('validate', function () {
  const allowed = this.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  if (this.type && this.category && !allowed.includes(this.category)) {
    this.invalidate('category', `"${this.category}" is not a valid ${this.type} category`);
  }
});

transactionSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Transaction', transactionSchema);
