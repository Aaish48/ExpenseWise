const mongoose = require('mongoose');

const isPlaceholder = (uri) => !uri || uri.includes('your_mongodb');

// Tries to connect once. Never throws: it prints a clear message instead,
// so the API keeps running and /api/health can report the database status.
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (isPlaceholder(uri)) {
    console.error('\n[DB] MONGODB_URI is not configured.');
    console.error('     Open server/.env and paste your MongoDB Atlas or local connection string.');
    console.error('     Then restart the backend.\n');
    return { connected: false, retry: false };
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log(`[DB] MongoDB connected (${mongoose.connection.host})`);
    return { connected: true };
  } catch (err) {
    console.error('\n[DB] Could not connect to MongoDB:', err.message);
    console.error('     - Atlas: check Network Access (allow your IP), username/password, and URL-encode special characters in the password.');
    console.error('     - Local: make sure the MongoDB service is running (mongodb://127.0.0.1:27017/expensewise).\n');
    return { connected: false, retry: true };
  }
}

module.exports = { connectDB };
