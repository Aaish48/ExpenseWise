import Logo from './Logo';
import { PiggyBank, ShieldCheck, TrendingUp } from 'lucide-react';

// Shared layout for the Login and Register pages.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 p-12 text-white lg:flex">
        <Logo light />
        <div>
          <h2 className="text-4xl font-bold leading-tight">Know where every rupee, dollar and cent goes.</h2>
          <p className="mt-4 max-w-md text-indigo-100">
            Track income and expenses, set monthly budgets and see your spending patterns at a glance.
          </p>
          <ul className="mt-8 space-y-4 text-sm text-indigo-100">
            <li className="flex items-center gap-3"><TrendingUp className="h-5 w-5" /> Clear charts of income vs expenses</li>
            <li className="flex items-center gap-3"><PiggyBank className="h-5 w-5" /> Budgets with smart overspend warnings</li>
            <li className="flex items-center gap-3"><ShieldCheck className="h-5 w-5" /> Your data stays private to your account</li>
          </ul>
        </div>
        <p className="text-xs text-indigo-200">© {new Date().getFullYear()} ExpenseWise</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>
          {children}
          <p className="mt-6 text-center text-sm text-slate-500">{footer}</p>
        </div>
      </div>
    </div>
  );
}
