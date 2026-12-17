import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Plus } from 'lucide-react';
import BudgetCard from '../components/budgets/BudgetCard';
import BudgetFormModal from '../components/budgets/BudgetFormModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ErrorMessage from '../components/common/ErrorMessage';
import { PageLoader } from '../components/common/Spinner';
import { useAppData } from '../context/AppDataContext';
import { useToast } from '../context/ToastContext';
import * as budgetService from '../services/budgetService';
import { getErrorMessage } from '../services/api';
import { formatCurrency, monthLabel } from '../utils/format';

export default function Budgets() {
  const { period, refreshKey, bump } = useAppData();
  const toast = useToast();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ open: false, budget: null });
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await budgetService.list({ month: period.month, year: period.year });
      setBudgets(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [period.month, period.year]);

  useEffect(() => { load(); }, [load, refreshKey]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await budgetService.remove(toDelete._id);
      toast.success('Budget deleted');
      setToDelete(null);
      bump();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const exceeded = budgets.filter((b) => b.status === 'exceeded');
  const warning = budgets.filter((b) => b.status === 'warning');
  const label = monthLabel(period.month, period.year);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Budgets</h1>
          <p className="text-sm text-slate-500">Monthly category budgets for {label}. Change month from the top bar.</p>
        </div>
        <button className="btn-primary" onClick={() => setForm({ open: true, budget: null })}><Plus className="h-4 w-4" /> Set budget</button>
      </div>

      <ErrorMessage message={error} onRetry={load} />

      {exceeded.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          Budget exceeded for: <strong>{exceeded.map((b) => b.category).join(', ')}</strong>
        </div>
      )}
      {warning.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          Over 80% used for: <strong>{warning.map((b) => b.category).join(', ')}</strong>
        </div>
      )}

      {loading && budgets.length === 0 ? (
        <PageLoader text="Loading budgets..." />
      ) : budgets.length === 0 ? (
        <div className="card">
          <EmptyState
            title={`No budgets for ${label}`}
            message="Set a budget for a category to track how much you have spent."
            action={<button className="btn-primary" onClick={() => setForm({ open: true, budget: null })}>Set a budget</button>}
          />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card p-5"><p className="text-sm text-slate-500">Total budgeted</p><p className="mt-1 text-xl font-bold">{formatCurrency(totalBudget)}</p></div>
            <div className="card p-5"><p className="text-sm text-slate-500">Total spent</p><p className="mt-1 text-xl font-bold">{formatCurrency(totalSpent)}</p></div>
            <div className="card p-5"><p className="text-sm text-slate-500">Remaining</p>
              <p className={`mt-1 text-xl font-bold ${totalBudget - totalSpent < 0 ? 'text-red-600' : 'text-emerald-600'}`}>{formatCurrency(totalBudget - totalSpent)}</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {budgets.map((b) => (
              <BudgetCard key={b._id} budget={b} onEdit={(x) => setForm({ open: true, budget: x })} onDelete={setToDelete} />
            ))}
          </div>
        </>
      )}

      <BudgetFormModal
        open={form.open}
        budget={form.budget}
        period={period}
        onClose={() => setForm({ open: false, budget: null })}
        onSaved={bump}
      />
      <ConfirmDialog
        open={!!toDelete}
        title="Delete budget"
        message={toDelete ? `Delete the ${toDelete.category} budget for ${label}?` : ''}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
