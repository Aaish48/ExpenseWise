const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Protects routes: expects "Authorization: Bearer <token>".
exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
  if (!token) throw new ApiError(401, 'Not authorized. Please log in.');

  const decoded = jwt.verify(token, process.env.JWT_SECRET); // throws if invalid/expired
  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, 'User no longer exists.');

  req.user = user; // controllers use req.user._id to scope every query
  next();
});
