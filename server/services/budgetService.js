const mongoose = require('mongoose');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const ApiError = require('../utils/ApiError');
const { monthRange, round } = require('../utils/period');

const FIELDS = ['category', 'amount', 'month', 'year'];
const pick = (data) => FIELDS.reduce((o, k) => (data[k] !== undefined ? { ...o, [k]: data[k] } : o), {});

// Aggregation: total expense per category for one month -> { Food: 120, Rent: 900 }
const getSpentMap = async (userId, month, year) => {
  const { start, end } = monthRange(month, year);
  const rows = await Transaction.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), type: 'expense', date: { $gte: start, $lt: end } } },
    { $group: { _id: '$category', spent: { $sum: '$amount' } } },
  ]);
  return rows.reduce((map, r) => ({ ...map, [r._id]: r.spent }), {});
};

// Adds spent / remaining / percentage / status to a budget document.
const decorate = (budget, spentMap) => {
  const spent = round(spentMap[budget.category] || 0);
  const percentage = round((spent / budget.amount) * 100);
  let status = 'ok';
  if (spent > budget.amount) status = 'exceeded'; // over budget
  else if (percentage > 80) status = 'warning'; // more than 80% used
  return { ...budget.toJSON(), spent, remaining: round(budget.amount - spent), percentage, status };
};

const findOwned = async (userId, id) => {
  const budget = await Budget.findOne({ _id: id, userId });
  if (!budget) throw new ApiError(404, 'Budget not found');
  return budget;
};

const withStats = async (userId, budget) =>
  decorate(budget, await getSpentMap(userId, budget.month, budget.year));

exports.create = async (userId, data) => {
  const budget = await Budget.create({ ...pick(data), userId }); // duplicate -> 11000 -> 409
  return withStats(userId, budget);
};

exports.list = async (userId, month, year) => {
  const [budgets, spentMap] = await Promise.all([
    Budget.find({ userId, month, year }).sort({ category: 1 }),
    getSpentMap(userId, month, year),
  ]);
  return budgets.map((b) => decorate(b, spentMap));
};

exports.update = async (userId, id, data) => {
  const budget = await findOwned(userId, id);
  budget.set(pick(data));
  await budget.save();
  return withStats(userId, budget);
};

exports.remove = async (userId, id) => {
  const budget = await findOwned(userId, id);
  await budget.deleteOne();
};
