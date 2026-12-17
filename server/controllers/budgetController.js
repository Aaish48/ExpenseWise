const asyncHandler = require('../utils/asyncHandler');
const service = require('../services/budgetService');
const { resolvePeriod } = require('../utils/period');

exports.create = asyncHandler(async (req, res) => {
  const data = await service.create(req.user._id, req.body);
  res.status(201).json({ success: true, message: 'Budget created', data });
});

exports.list = asyncHandler(async (req, res) => {
  const { month, year } = resolvePeriod(req.query);
  const data = await service.list(req.user._id, month, year);
  res.json({ success: true, data });
});

exports.update = asyncHandler(async (req, res) => {
  const data = await service.update(req.user._id, req.params.id, req.body);
  res.json({ success: true, message: 'Budget updated', data });
});

exports.remove = asyncHandler(async (req, res) => {
  await service.remove(req.user._id, req.params.id);
  res.json({ success: true, message: 'Budget deleted' });
});
