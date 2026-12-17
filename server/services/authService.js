const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { generateToken } = require('../utils/token');

exports.register = async ({ name, email, password }) => {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, 'Email is already registered');
  const user = await User.create({ name, email, password }); // password hashed in the model
  return { user, token: generateToken(user._id) };
};

exports.login = async ({ email, password }) => {
  // password has select:false, so we ask for it explicitly here.
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  // Same message for unknown email and wrong password (avoids leaking which emails exist).
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  return { user, token: generateToken(user._id) };
};
