const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

// Fails fast with a clear message instead of letting Mongoose queries hang.
module.exports = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new ApiError(503, 'Database is not connected. Check MONGODB_URI in server/.env and make sure MongoDB is reachable.')
    );
  }
  next();
};
