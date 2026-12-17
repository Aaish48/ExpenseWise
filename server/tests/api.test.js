process.env.JWT_SECRET = 'test_secret';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const User = require('../models/User');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

let mongod;
const now = new Date();
const MONTH = now.getUTCMonth() + 1;
const YEAR = now.getUTCFullYear();
const TODAY = now.toISOString().slice(0, 10);

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([User.init(), Budget.init(), Transaction.init()]); // build unique indexes
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const registerUser = async (email, name = 'Test User') => {
  const res = await request(app).post('/api/auth/register').send({ name, email, password: 'secret123' });
  return res.body.data.token;
};
const auth = (token) => ({ Authorization: `Bearer ${token}` });
const makeTx = (token, overrides = {}) =>
  request(app).post('/api/transactions').set(auth(token)).send({
    title: 'Lunch', amount: 20, type: 'expense', category: 'Food', date: TODAY, ...overrides,
  });

describe('Health', () => {
  it('reports the database status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.database.status).toBe('connected');
  });
});

describe('Authentication', () => {
  it('registers a user without exposing the password', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Ann', email: 'ann@test.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('ann@test.com');
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('stores a hashed password', async () => {
    const user = await User.findOne({ email: 'ann@test.com' }).select('+password');
    expect(user.password).not.toBe('secret123');
  });

  it('rejects duplicate emails', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Ann', email: 'ann@test.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  it('validates registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: '', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'ann@test.com', password: 'secret123' });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });

  it('rejects an invalid login', async () => {
    const wrongPw = await request(app).post('/api/auth/login').send({ email: 'ann@test.com', password: 'nope-nope' });
    const noUser = await request(app).post('/api/auth/login').send({ email: 'ghost@test.com', password: 'secret123' });
    expect(wrongPw.status).toBe(401);
    expect(noUser.status).toBe(401);
  });

  it('returns the current user from /me', async () => {
    const token = await registerUser('me@test.com', 'Me User');
    const res = await request(app).get('/api/auth/me').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.data.user.name).toBe('Me User');
  });
});

describe('Unauthorized access', () => {
  it('blocks requests without a token', async () => {
    const res = await request(app).get('/api/transactions');
    expect(res.status).toBe(401);
  });

  it('blocks requests with an invalid token', async () => {
    const res = await request(app).get('/api/dashboard/summary').set(auth('not.a.token'));
    expect(res.status).toBe(401);
  });

  it('does not let a user touch another user\'s transaction', async () => {
    const owner = await registerUser('owner@test.com');
    const intruder = await registerUser('intruder@test.com');
    const created = await makeTx(owner);
    const id = created.body.data._id;

    expect((await request(app).get(`/api/transactions/${id}`).set(auth(intruder))).status).toBe(404);
    expect((await request(app).put(`/api/transactions/${id}`).set(auth(intruder))
      .send({ title: 'Hack', amount: 1, type: 'expense', category: 'Food', date: TODAY })).status).toBe(404);
    expect((await request(app).delete(`/api/transactions/${id}`).set(auth(intruder))).status).toBe(404);
    expect((await request(app).get(`/api/transactions/${id}`).set(auth(owner))).status).toBe(200);
  });
});

describe('Transactions', () => {
  let token;
  beforeAll(async () => { token = await registerUser('tx@test.com'); });

  it('creates a transaction', async () => {
    const res = await makeTx(token, { title: 'Pizza', amount: 25.5 });
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Pizza');
    expect(res.body.data.amount).toBe(25.5);
  });

  it('validates amount, category and required fields', async () => {
    expect((await makeTx(token, { amount: -5 })).status).toBe(400);
    expect((await makeTx(token, { amount: 'abc' })).status).toBe(400);
    expect((await makeTx(token, { title: '' })).status).toBe(400);
    expect((await makeTx(token, { category: 'Salary' })).status).toBe(400); // income category on expense
    expect((await makeTx(token, { date: 'not-a-date' })).status).toBe(400);
  });

  it('rejects an invalid id', async () => {
    const res = await request(app).get('/api/transactions/123').set(auth(token));
    expect(res.status).toBe(400);
  });

  it('updates a transaction', async () => {
    const created = await makeTx(token, { title: 'Old title' });
    const res = await request(app).put(`/api/transactions/${created.body.data._id}`).set(auth(token))
      .send({ title: 'New title', amount: 99, type: 'expense', category: 'Bills', date: TODAY });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('New title');
    expect(res.body.data.category).toBe('Bills');
  });

  it('deletes a transaction', async () => {
    const created = await makeTx(token, { title: 'To delete' });
    const id = created.body.data._id;
    expect((await request(app).delete(`/api/transactions/${id}`).set(auth(token))).status).toBe(200);
    expect((await request(app).get(`/api/transactions/${id}`).set(auth(token))).status).toBe(404);
  });

  describe('filtering, sorting and pagination', () => {
    let t;
    beforeAll(async () => {
      t = await registerUser('filter@test.com');
      await makeTx(t, { title: 'Salary Jan', amount: 3000, type: 'income', category: 'Salary', date: '2025-01-05' });
      await makeTx(t, { title: 'Coffee beans', amount: 15, category: 'Food', date: '2025-01-10' });
      await makeTx(t, { title: 'Bus ticket', amount: 5, category: 'Transportation', date: '2025-02-01' });
      await makeTx(t, { title: 'Dinner out', amount: 60, category: 'Food', date: '2025-02-14' });
    });
    const get = (qs) => request(app).get(`/api/transactions?${qs}`).set(auth(t));

    it('filters by type', async () => {
      const res = await get('type=income');
      expect(res.body.pagination.total).toBe(1);
      expect(res.body.data[0].title).toBe('Salary Jan');
    });
    it('filters by category', async () => {
      expect((await get('category=Food')).body.pagination.total).toBe(2);
    });
    it('searches by title (case-insensitive)', async () => {
      const res = await get('search=COFFEE');
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Coffee beans');
    });
    it('filters by date range (end date inclusive)', async () => {
      const res = await get('startDate=2025-02-01&endDate=2025-02-14');
      expect(res.body.pagination.total).toBe(2);
    });
    it('sorts by amount', async () => {
      const res = await get('sortBy=amount&order=asc');
      expect(res.body.data[0].amount).toBe(5);
    });
    it('paginates', async () => {
      const res = await get('limit=3&page=2');
      expect(res.body.data).toHaveLength(1);
      expect(res.body.pagination).toMatchObject({ page: 2, limit: 3, total: 4, pages: 2 });
    });
  });
});

describe('Budgets', () => {
  let token;
  beforeAll(async () => { token = await registerUser('budget@test.com'); });
  const createBudget = (body = {}) =>
    request(app).post('/api/budgets').set(auth(token))
      .send({ category: 'Food', amount: 100, month: MONTH, year: YEAR, ...body });

  it('creates a budget', async () => {
    const res = await createBudget();
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ category: 'Food', spent: 0, remaining: 100, status: 'ok' });
  });

  it('prevents duplicates for the same category and month', async () => {
    expect((await createBudget()).status).toBe(409);
  });

  it('validates input', async () => {
    expect((await createBudget({ category: 'Salary' })).status).toBe(400);
    expect((await createBudget({ amount: 0 })).status).toBe(400);
    expect((await createBudget({ month: 13 })).status).toBe(400);
  });

  it('calculates spent, warning and exceeded states', async () => {
    await makeTx(token, { amount: 85, category: 'Food' });
    let res = await request(app).get(`/api/budgets?month=${MONTH}&year=${YEAR}`).set(auth(token));
    expect(res.body.data[0]).toMatchObject({ spent: 85, remaining: 15, percentage: 85, status: 'warning' });

    await makeTx(token, { amount: 30, category: 'Food' });
    res = await request(app).get(`/api/budgets?month=${MONTH}&year=${YEAR}`).set(auth(token));
    expect(res.body.data[0]).toMatchObject({ spent: 115, remaining: -15, status: 'exceeded' });
  });

  it('updates and deletes a budget', async () => {
    const list = await request(app).get(`/api/budgets?month=${MONTH}&year=${YEAR}`).set(auth(token));
    const id = list.body.data[0]._id;
    const upd = await request(app).put(`/api/budgets/${id}`).set(auth(token))
      .send({ category: 'Food', amount: 500, month: MONTH, year: YEAR });
    expect(upd.status).toBe(200);
    expect(upd.body.data.status).toBe('ok');
    expect((await request(app).delete(`/api/budgets/${id}`).set(auth(token))).status).toBe(200);
    expect((await request(app).delete(`/api/budgets/${id}`).set(auth(token))).status).toBe(404);
  });
});

describe('Dashboard', () => {
  let token;
  beforeAll(async () => {
    token = await registerUser('dash@test.com');
    const lastMonth = new Date(Date.UTC(YEAR, MONTH - 2, 15)).toISOString().slice(0, 10);
    await makeTx(token, { title: 'Salary', amount: 1000, type: 'income', category: 'Salary' });
    await makeTx(token, { title: 'Groceries', amount: 200, category: 'Food' });
    await makeTx(token, { title: 'Rent', amount: 100, category: 'Rent' });
    await makeTx(token, { title: 'Old bonus', amount: 500, type: 'income', category: 'Other Income', date: lastMonth });
  });
  const get = (path) => request(app).get(`/api/dashboard/${path}?month=${MONTH}&year=${YEAR}`).set(auth(token));

  it('calculates the summary', async () => {
    const res = await get('summary');
    expect(res.body.data).toEqual({
      totalIncome: 1500, totalExpenses: 300, balance: 1200,
      monthlyIncome: 1000, monthlyExpenses: 300, monthlySavings: 700,
    });
  });

  it('returns expense distribution by category', async () => {
    const res = await get('categories');
    expect(res.body.data.map((c) => c.category)).toEqual(['Food', 'Rent']);
    expect(res.body.data[0]).toMatchObject({ total: 200, percentage: 66.67 });
  });

  it('returns a 6-month trend with zero-filled months', async () => {
    const res = await get('monthly');
    expect(res.body.data).toHaveLength(6);
    const current = res.body.data[5];
    expect(current).toMatchObject({ income: 1000, expense: 300 });
    expect(res.body.data[4].income).toBe(500);
  });

  it('returns recent transactions', async () => {
    const res = await request(app).get('/api/dashboard/recent-transactions').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(4);
  });
});
