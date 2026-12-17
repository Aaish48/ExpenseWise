import { Search, X } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/constants';

export default function TransactionFilters({ filters, onChange, onReset }) {
  const set = (name) => (e) => onChange({ [name]: e.target.value });
  return (
    <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
      <div className="relative sm:col-span-2">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <input className="input !pl-9" placeholder="Search by title" value={filters.search} onChange={set('search')} />
      </div>
      <select className="input" value={filters.type} onChange={set('type')} aria-label="Type">
        <option value="">All types</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>
      <select className="input" value={filters.category} onChange={set('category')} aria-label="Category">
        <option value="">All categories</option>
        <optgroup label="Income">{INCOME_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</optgroup>
        <optgroup label="Expense">{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</optgroup>
      </select>
      <input type="date" className="input" value={filters.startDate} onChange={set('startDate')} aria-label="From date" title="From date" />
      <div className="flex gap-2">
        <input type="date" className="input" value={filters.endDate} onChange={set('endDate')} aria-label="To date" title="To date" />
        <button className="btn-secondary !px-3" onClick={onReset} title="Clear filters" aria-label="Clear filters">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
