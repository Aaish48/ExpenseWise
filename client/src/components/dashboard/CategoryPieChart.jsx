import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CATEGORY_COLORS } from '../../utils/constants';
import { formatCurrency } from '../../utils/format';
import EmptyState from '../common/EmptyState';

export default function CategoryPieChart({ data }) {
  if (!data.length) {
    return <EmptyState title="No expenses this month" message="Add an expense to see your spending breakdown." />;
  }
  return (
    <div>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="total" nameKey="category" innerRadius={55} outerRadius={85} paddingAngle={2}>
              {data.map((d) => <Cell key={d.category} fill={CATEGORY_COLORS[d.category] || '#94a3b8'} />)}
            </Pie>
            <Tooltip formatter={(v) => formatCurrency(v)} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        {data.map((d) => (
          <li key={d.category} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_COLORS[d.category] || '#94a3b8' }} />
              {d.category}
            </span>
            <span className="font-medium text-slate-800">{d.percentage}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
