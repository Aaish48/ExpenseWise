import { Link } from 'react-router-dom';
import { formatCurrency, formatDate } from '../../utils/format';
import EmptyState from '../common/EmptyState';

export default function RecentTransactions({ items, onAdd }) {
  if (!items.length) {
    return (
      <EmptyState
        title="No transactions yet"
        message="Start by adding your first income or expense."
        action={<button className="btn-primary" onClick={onAdd}>Add transaction</button>}
      />
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-slate-400">
          <tr>
            <th className="py-2 pr-4 font-medium">Title</th>
            <th className="py-2 pr-4 font-medium">Category</th>
            <th className="py-2 pr-4 font-medium">Date</th>
            <th className="py-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((t) => (
            <tr key={t._id}>
              <td className="py-3 pr-4 font-medium text-slate-800">{t.title}</td>
              <td className="py-3 pr-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{t.category}</span></td>
              <td className="py-3 pr-4 text-slate-500">{formatDate(t.date)}</td>
              <td className={`py-3 text-right font-semibold ${t.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Link to="/transactions" className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline">
        View all transactions →
      </Link>
    </div>
  );
}
