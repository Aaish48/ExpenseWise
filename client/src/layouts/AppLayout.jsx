import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, Menu, PiggyBank, Plus, Receipt, Search, X } from 'lucide-react';
import Logo from '../components/common/Logo';
import ConfirmDialog from '../components/common/ConfirmDialog';
import TransactionFormModal from '../components/transactions/TransactionFormModal';
import { AppDataProvider, useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', icon: Receipt },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
];

const pad = (n) => String(n).padStart(2, '0');

function Shell() {
  const { user, logout } = useAuth();
  const { period, setPeriod, txForm, openTxForm, closeTxForm, bump } = useAppData();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [query, setQuery] = useState('');
  const menuRef = useRef(null);

  // Close the user menu when clicking outside of it.
  useEffect(() => {
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/transactions?search=${encodeURIComponent(query.trim())}`);
  };

  const onMonthChange = (e) => {
    const [y, m] = e.target.value.split('-');
    if (y && m) setPeriod({ year: Number(y), month: Number(m) });
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-white p-4">
      <div className="mb-8 flex items-center justify-between px-2 pt-2">
        <Logo />
        <button className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
              }`
            }
          >
            <Icon className="h-5 w-5" /> {label}
          </NavLink>
        ))}
      </nav>
      <button onClick={() => setConfirmLogout(true)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600">
        <LogOut className="h-5 w-5" /> Logout
      </button>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-100 lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative h-full w-64 shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-slate-100 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <div className="lg:hidden"><Logo /></div>

          <form onSubmit={onSearch} className="relative order-last w-full sm:order-none sm:ml-2 sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input className="input !pl-9" placeholder="Search transactions..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </form>

          <div className="ml-auto flex items-center gap-3">
            <input
              type="month"
              className="input !w-auto"
              value={`${period.year}-${pad(period.month)}`}
              onChange={onMonthChange}
              aria-label="Select month"
            />
            <button className="btn-primary hidden sm:inline-flex" onClick={() => openTxForm()}>
              <Plus className="h-4 w-4" /> Add
            </button>

            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-100">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-[120px] truncate text-sm font-medium text-slate-700 md:block">{user.name}</span>
                <ChevronDown className="hidden h-4 w-4 text-slate-400 md:block" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-100 bg-white p-2 shadow-lg">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-slate-800">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <button onClick={() => { setMenuOpen(false); setConfirmLogout(true); }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-6">
          <Outlet />
        </main>
      </div>

      {/* Floating add button on mobile */}
      <button className="btn-primary fixed bottom-5 right-5 z-20 !rounded-full !p-4 shadow-lg sm:hidden" onClick={() => openTxForm()} aria-label="Add transaction">
        <Plus className="h-5 w-5" />
      </button>

      <TransactionFormModal open={txForm.open} transaction={txForm.transaction} onClose={closeTxForm} onSaved={bump} />
      <ConfirmDialog
        open={confirmLogout}
        title="Log out"
        message="Are you sure you want to log out?"
        confirmText="Logout"
        onConfirm={logout}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
}

export default function AppLayout() {
  return (
    <AppDataProvider>
      <Shell />
    </AppDataProvider>
  );
}
