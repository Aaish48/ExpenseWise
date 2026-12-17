const mongoose = require('mongoose');
const { EXPENSE_CATEGORIES } = require('../utils/constants');

const budgetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true, enum: EXPENSE_CATEGORIES },
    amount: { type: Number, required: true, min: [0.01, 'Budget must be greater than 0'] },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true, min: 2000, max: 2100 },
  },
  { timestamps: true }
);

// One budget per user + category + month + year (prevents duplicates).
budgetSchema.index({ userId: 1, category: 1, month: 1, year: 1 }, { unique: true });

budgetSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Budget', budgetSchema);
