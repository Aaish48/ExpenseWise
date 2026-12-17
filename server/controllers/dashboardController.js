const asyncHandler = require('../utils/asyncHandler');
const service = require('../services/dashboardService');
const { resolvePeriod } = require('../utils/period');

exports.summary = asyncHandler(async (req, res) => {
  const { month, year } = resolvePeriod(req.query);
  res.json({ success: true, data: await service.getSummary(req.user._id, month, year) });
});

exports.monthly = asyncHandler(async (req, res) => {
  const { month, year } = resolvePeriod(req.query);
  res.json({ success: true, data: await service.getMonthlyTrend(req.user._id, month, year) });
});

exports.categories = asyncHandler(async (req, res) => {
  const { month, year } = resolvePeriod(req.query);
  res.json({ success: true, data: await service.getCategoryBreakdown(req.user._id, month, year) });
});

exports.recent = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.getRecent(req.user._id) });
});
