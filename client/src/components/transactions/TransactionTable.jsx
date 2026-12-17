import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/format';

function SortHeader({ label, field, sortBy, order, onSort, align = 'left' }) {
  const active = sortBy === field;
  const Icon = order === 'asc' ? ArrowUp : ArrowDown;
  return (
    <th className={`px-4 py-3 font-medium text-${align}`}>
      <button onClick={() => onSort(field)} className={`inline-flex items-center gap-1 uppercase ${active ? 'text-indigo-600' : ''}`}>
        {label} {active && <Icon className="h-3.5 w-3.5" />}
      </button>
    </th>
  );
}

export default function TransactionTable({ items, sortBy, order, onSort, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <SortHeader label="Date" field="date" sortBy={sortBy} order={order} onSort={onSort} />
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Category</th>
            <SortHeader label="Amount" field="amount" sortBy={sortBy} order={order} onSort={onSort} align="right" />
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((t) => (
            <tr key={t._id} className="hover:bg-slate-50/60">
              <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(t.date)}</td>
              <td className="px-4 py-3">
                <p className="font-medium text-slate-800">{t.title}</p>
                {t.description && <p className="max-w-xs truncate text-xs text-slate-400">{t.description}</p>}
              </td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  t.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                }`}>{t.category}</span>
              </td>
              <td className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${t.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <button onClick={() => onEdit(t)} className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600" aria-label="Edit">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => onDelete(t)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
