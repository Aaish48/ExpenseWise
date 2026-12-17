require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your_secret_key') {
  console.error('\n[CONFIG] JWT_SECRET is missing or still the placeholder.');
  console.error('         Run setup.ps1 / setup.sh, or set a long random value in server/.env\n');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

async function connectWithRetry() {
  const result = await connectDB();
  if (!result.connected && result.retry) {
    console.log('[DB] Retrying in 15 seconds...');
    setTimeout(connectWithRetry, 15000);
  }
}

const server = app.listen(PORT, () => {
  console.log(`[API] ExpenseWise backend running on http://localhost:${PORT}`);
  connectWithRetry();
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n[API] Port ${PORT} is already in use. Stop the other process or change PORT in server/.env\n`);
  } else {
    console.error(err);
  }
  process.exit(1);
});
