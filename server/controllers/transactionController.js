const asyncHandler = require('../utils/asyncHandler');
const service = require('../services/transactionService');

exports.create = asyncHandler(async (req, res) => {
  const data = await service.create(req.user._id, req.body);
  res.status(201).json({ success: true, message: 'Transaction added', data });
});

exports.list = asyncHandler(async (req, res) => {
  const { items, pagination } = await service.list(req.user._id, req.query);
  res.json({ success: true, data: items, pagination });
});

exports.getOne = asyncHandler(async (req, res) => {
  const data = await service.getOne(req.user._id, req.params.id);
  res.json({ success: true, data });
});

exports.update = asyncHandler(async (req, res) => {
  const data = await service.update(req.user._id, req.params.id, req.body);
  res.json({ success: true, message: 'Transaction updated', data });
});

exports.remove = asyncHandler(async (req, res) => {
  await service.remove(req.user._id, req.params.id);
  res.json({ success: true, message: 'Transaction deleted' });
});
