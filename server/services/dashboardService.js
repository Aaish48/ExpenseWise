const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const { monthRange, round } = require('../utils/period');

const oid = (id) => new mongoose.Types.ObjectId(id);

// [{ _id: 'income', total: 100 }, ...] -> { income: 100, expense: 0 }
const toTotals = (groups) => {
  const t = { income: 0, expense: 0 };
  groups.forEach((g) => { t[g._id] = g.total; });
  return t;
};

/**
 * Summary cards.
 * Two aggregations: all-time totals (income, expenses, balance)
 * and totals for the selected month (monthly savings).
 */
exports.getSummary = async (userId, month, year) => {
  const { start, end } = monthRange(month, year);
  const group = { $group: { _id: '$type', total: { $sum: '$amount' } } };

  const [allTime, thisMonth] = await Promise.all([
    Transaction.aggregate([{ $match: { userId: oid(userId) } }, group]),
    Transaction.aggregate([{ $match: { userId: oid(userId), date: { $gte: start, $lt: end } } }, group]),
  ]);

  const all = toTotals(allTime);
  const mon = toTotals(thisMonth);
  return {
    totalIncome: round(all.income),
    totalExpenses: round(all.expense),
    balance: round(all.income - all.expense),
    monthlyIncome: round(mon.income),
    monthlyExpenses: round(mon.expense),
    monthlySavings: round(mon.income - mon.expense),
  };
};

/**
 * Income vs expenses for the last 6 months ending at the selected month.
 * $group by (year, month, type) then we fill empty months with zeros in JS,
 * so charts always show a continuous 6-month range.
 */
exports.getMonthlyTrend = async (userId, month, year, months = 6) => {
  const start = new Date(Date.UTC(year, month - months, 1));
  const { end } = monthRange(month, year);

  const rows = await Transaction.aggregate([
    { $match: { userId: oid(userId), date: { $gte: start, $lt: end } } },
    {
      $group: {
        _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
        total: { $sum: '$amount' },
      },
    },
  ]);

  const buckets = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(year, month - 1 - i, 1));
    buckets.push({
      year: d.getUTCFullYear(),
      month: d.getUTCMonth() + 1,
      label: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
      income: 0,
      expense: 0,
    });
  }
  rows.forEach((r) => {
    const bucket = buckets.find((b) => b.year === r._id.year && b.month === r._id.month);
    if (bucket) bucket[r._id.type] = round(r.total);
  });
  return buckets;
};

/**
 * Expense distribution by category for the selected month (pie chart).
 */
exports.getCategoryBreakdown = async (userId, month, year) => {
  const { start, end } = monthRange(month, year);
  const rows = await Transaction.aggregate([
    { $match: { userId: oid(userId), type: 'expense', date: { $gte: start, $lt: end } } },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const grand = rows.reduce((s, r) => s + r.total, 0);
  return rows.map((r) => ({
    category: r._id,
    total: round(r.total),
    count: r.count,
    percentage: grand ? round((r.total / grand) * 100) : 0,
  }));
};

exports.getRecent = (userId, limit = 5) =>
  Transaction.find({ userId }).sort({ date: -1, createdAt: -1 }).limit(limit);
