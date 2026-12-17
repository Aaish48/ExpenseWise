import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCompact, formatCurrency } from '../../utils/format';

export default function MonthlyBarChart({ data }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="label" tickFormatter={(l) => l.split(' ')[0]} tick={{ fontSize: 12 }} stroke="#94a3b8" />
          <YAxis tickFormatter={formatCompact} tick={{ fontSize: 12 }} stroke="#94a3b8" width={50} />
          <Tooltip formatter={(v) => formatCurrency(v)} cursor={{ fill: '#eef2ff' }} />
          <Bar dataKey="expense" name="Expenses" fill="#6366f1" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
