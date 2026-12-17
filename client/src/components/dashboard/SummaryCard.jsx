import { formatCurrency } from '../../utils/format';

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600',
  green: 'bg-emerald-50 text-emerald-600',
  red: 'bg-red-50 text-red-600',
  blue: 'bg-sky-50 text-sky-600',
};

export default function SummaryCard({ title, value, icon: Icon, tone = 'indigo', hint }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-xl p-2.5 ${TONES[tone]}`}><Icon className="h-5 w-5" /></div>
      </div>
      <p className={`mt-3 text-2xl font-bold ${value < 0 ? 'text-red-600' : 'text-slate-900'}`}>{formatCurrency(value)}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
