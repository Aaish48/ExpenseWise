/**
 * Demo data seeder.
 *   npm run seed           -> creates demo user + ~6 months of data
 *   npm run seed:destroy   -> deletes the demo user and all of its data
 * It only ever touches the demo account (demo@expensewise.com).
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

const DEMO = { name: 'Demo User', email: 'demo@expensewise.com', password: 'Demo@1234' };

const buildTransactions = (userId) => {
  const now = new Date();
  const today = now.getUTCDate();
  const out = [];

  for (let m = 0; m < 6; m++) {
    const base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - m, 1));
    // Small deterministic variation so charts do not look flat.
    const vary = (n, i) => n + ((m * 37 + i * 13) % 60);
    const add = (day, type, category, title, amount, description = '') => {
      // In the current month, never create transactions in the future.
      const d = m === 0 ? Math.min(day, today) : day;
      out.push({
        userId, type, category, title, amount,
        description,
        date: new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), d)),
      });
    };

    add(1, 'income', 'Salary', 'Monthly salary', 4500, 'Paycheck');
    if (m % 2 === 0) add(12, 'income', 'Freelancing', 'Website project', vary(600, 1), 'Client work');
    if (m % 3 === 0) add(15, 'income', 'Investments', 'Dividends', vary(90, 2));
    if (m === 1) add(20, 'income', 'Business', 'Side business sales', 350);

    add(2, 'expense', 'Rent', 'Apartment rent', 1200);
    add(5, 'expense', 'Bills', 'Electricity & internet', vary(130, 3));
    add(4, 'expense', 'Food', 'Groceries', vary(70, 4));
    add(11, 'expense', 'Food', 'Restaurant dinner', vary(40, 5));
    add(19, 'expense', 'Food', 'Weekly groceries', vary(80, 6));
    add(7, 'expense', 'Transportation', 'Fuel', vary(45, 7));
    add(21, 'expense', 'Transportation', 'Metro pass', 30);
    add(9, 'expense', 'Shopping', 'Clothes', vary(80, 8));
    add(14, 'expense', 'Entertainment', 'Movies & streaming', vary(25, 9));
    if (m % 2 === 1) add(16, 'expense', 'Healthcare', 'Pharmacy', vary(35, 10));
    if (m === 2) add(18, 'expense', 'Education', 'Online course', 120);
  }
  return out;
};

async function run() {
  if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes('your_mongodb')) {
    console.error('Set MONGODB_URI in server/.env first.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  const existing = await User.findOne({ email: DEMO.email });

  if (process.argv.includes('--destroy')) {
    if (existing) {
      await Transaction.deleteMany({ userId: existing._id });
      await Budget.deleteMany({ userId: existing._id });
      await existing.deleteOne();
      console.log('Demo user and demo data deleted.');
    } else {
      console.log('No demo user found. Nothing to delete.');
    }
    return;
  }

  if (existing) {
    console.log('Demo user already exists. Run "npm run seed:destroy" first to reset it.');
    return;
  }

  const user = await User.create(DEMO);
  const txs = buildTransactions(user._id);
  await Transaction.insertMany(txs);

  const now = new Date();
  const month = now.getUTCMonth() + 1;
  const year = now.getUTCFullYear();
  await Budget.insertMany([
    { category: 'Food', amount: 250, month, year },
    { category: 'Transportation', amount: 100, month, year },
    { category: 'Shopping', amount: 120, month, year },
    { category: 'Entertainment', amount: 60, month, year },
    { category: 'Bills', amount: 200, month, year },
  ].map((b) => ({ ...b, userId: user._id })));

  console.log(`Seeded ${txs.length} transactions and 5 budgets.`);
  console.log(`Login with  ${DEMO.email}  /  ${DEMO.password}`);
}

run()
  .catch((err) => { console.error('Seed failed:', err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
