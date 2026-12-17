const Transaction = require('../models/Transaction');
const ApiError = require('../utils/ApiError');

const FIELDS = ['title', 'amount', 'type', 'category', 'description', 'date'];
const pick = (data) => FIELDS.reduce((o, k) => (data[k] !== undefined ? { ...o, [k]: data[k] } : o), {});
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Always includes userId, so a user can only ever see their own records.
const findOwned = async (userId, id) => {
  const tx = await Transaction.findOne({ _id: id, userId });
  if (!tx) throw new ApiError(404, 'Transaction not found');
  return tx;
};

exports.create = (userId, data) => Transaction.create({ ...pick(data), userId });

exports.getOne = findOwned;

exports.update = async (userId, id, data) => {
  const tx = await findOwned(userId, id);
  tx.set(pick(data));
  return tx.save(); // save() runs the schema validators
};

exports.remove = async (userId, id) => {
  const tx = await findOwned(userId, id);
  await tx.deleteOne();
};

// Filtering, sorting and pagination all happen in MongoDB.
exports.list = async (userId, q) => {
  const filter = { userId };
  if (q.type) filter.type = q.type;
  if (q.category) filter.category = q.category;
  if (q.search) filter.title = { $regex: escapeRegex(q.search.trim()), $options: 'i' };
  if (q.startDate || q.endDate) {
    filter.date = {};
    if (q.startDate) filter.date.$gte = new Date(q.startDate);
    if (q.endDate) {
      const end = new Date(q.endDate);
      end.setUTCHours(23, 59, 59, 999); // include the whole end day
      filter.date.$lte = end;
    }
  }

  const page = parseInt(q.page, 10) || 1;
  const limit = Math.min(parseInt(q.limit, 10) || 10, 100);
  const sortBy = ['date', 'amount', 'createdAt'].includes(q.sortBy) ? q.sortBy : 'date';
  const direction = q.order === 'asc' ? 1 : -1;

  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ [sortBy]: direction, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Transaction.countDocuments(filter),
  ]);

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } };
};
