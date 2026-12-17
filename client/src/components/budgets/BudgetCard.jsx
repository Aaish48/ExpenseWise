import { AlertTriangle, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../utils/format';

const BAR = { ok: 'bg-indigo-500', warning: 'bg-amber-500', exceeded: 'bg-red-500' };

export default function BudgetCard({ budget, onEdit, onDelete }) {
  const { category, amount, spent, remaining, percentage, status } = budget;
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-slate-900">{category}</h3>
          <p className="text-sm text-slate-500">{formatCurrency(spent)} of {formatCurrency(amount)}</p>
        </div>
        <div className="flex gap-1">
          <button onClick={() => onEdit(budget)} className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600" aria-label="Edit budget">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={() => onDelete(budget)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete budget">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full transition-all ${BAR[status]}`} style={{ width: `${Math.min(percentage, 100)}%` }} />
      </div>

      <div className="mt-2 flex justify-between text-sm">
        <span className="font-medium text-slate-700">{percentage}% used</span>
        <span className={remaining < 0 ? 'font-medium text-red-600' : 'text-slate-500'}>
          {remaining < 0 ? `${formatCurrency(Math.abs(remaining))} over` : `${formatCurrency(remaining)} left`}
        </span>
      </div>

      {status !== 'ok' && (
        <div className={`mt-3 flex items-start gap-2 rounded-lg p-2.5 text-xs ${
          status === 'exceeded' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
        }`}>
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {status === 'exceeded'
            ? `Budget exceeded! You are ${formatCurrency(Math.abs(remaining))} over your ${category} budget.`
            : `Warning: you have used more than 80% of your ${category} budget.`}
        </div>
      )}
    </div>
  );
}
