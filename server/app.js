const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const requireDb = require('./middleware/requireDb');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json({ limit: '1mb' }));

// Health check: confirms the API is up and reports the database state.
app.get('/api/health', (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const db = states[mongoose.connection.readyState] || 'unknown';
  res.json({
    success: true,
    status: 'ok',
    uptime: Math.round(process.uptime()),
    database: { status: db, connected: db === 'connected' },
  });
});

// Everything below needs the database.
app.use('/api', requireDb);
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/budgets', require('./routes/budgetRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
