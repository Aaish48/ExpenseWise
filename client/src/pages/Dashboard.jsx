import { useCallback, useEffect, useState } from 'react';
import { PiggyBank, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import SummaryCard from '../components/dashboard/SummaryCard';
import IncomeExpenseChart from '../components/dashboard/IncomeExpenseChart';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import MonthlyBarChart from '../components/dashboard/MonthlyBarChart';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import { PageLoader } from '../components/common/Spinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import * as dashboardService from '../services/dashboardService';
import { getErrorMessage } from '../services/api';
import { monthLabel } from '../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const { period, refreshKey, openTxForm } = useAppData();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { month: period.month, year: period.year };
      const [summary, monthly, categories, recent] = await Promise.all([
        dashboardService.getSummary(params),
        dashboardService.getMonthly(params),
        dashboardService.getCategories(params),
        dashboardService.getRecent(),
      ]);
      setData({ summary: summary.data, monthly: monthly.data, categories: categories.data, recent: recent.data });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [period.month, period.year]);

  // Reload when the month changes or after any add/edit/delete (refreshKey).
  useEffect(() => { load(); }, [load, refreshKey]);

  const label = monthLabel(period.month, period.year);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user.name.split(' ')[0]} 👋</h1>
        <p className="text-sm text-slate-500">Here is your financial overview for {label}.</p>
      </div>

      <ErrorMessage message={error} onRetry={load} />
      {loading && !data ? (
        <PageLoader text="Loading dashboard..." />
      ) : data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard title="Total Income" value={data.summary.totalIncome} icon={TrendingUp} tone="green" hint="All time" />
            <SummaryCard title="Total Expenses" value={data.summary.totalExpenses} icon={TrendingDown} tone="red" hint="All time" />
            <SummaryCard title="Current Balance" value={data.summary.balance} icon={Wallet} tone="indigo" hint="Income − expenses" />
            <SummaryCard title="Monthly Savings" value={data.summary.monthlySavings} icon={PiggyBank} tone="blue" hint={label} />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <section className="card p-5 xl:col-span-2">
              <h2 className="mb-4 font-semibold text-slate-900">Income vs Expenses</h2>
              <IncomeExpenseChart data={data.monthly} />
            </section>
            <section className="card p-5">
              <h2 className="mb-4 font-semibold text-slate-900">Expenses by category</h2>
              <CategoryPieChart data={data.categories} />
            </section>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <section className="card p-5">
              <h2 className="mb-4 font-semibold text-slate-900">Monthly spending</h2>
              <MonthlyBarChart data={data.monthly} />
            </section>
            <section className="card p-5 xl:col-span-2">
              <h2 className="mb-4 font-semibold text-slate-900">Recent transactions</h2>
              <RecentTransactions items={data.recent} onAdd={() => openTxForm()} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
