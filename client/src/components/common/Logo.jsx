import { Wallet } from 'lucide-react';

export default function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className={`rounded-xl p-2 ${light ? 'bg-white/20 text-white' : 'bg-indigo-600 text-white'}`}>
        <Wallet className="h-5 w-5" />
      </div>
      <span className={`text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>ExpenseWise</span>
    </div>
  );
}
