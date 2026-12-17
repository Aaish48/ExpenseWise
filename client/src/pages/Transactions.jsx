import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import TransactionFilters from '../components/transactions/TransactionFilters';
import TransactionTable from '../components/transactions/TransactionTable';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ErrorMessage from '../components/common/ErrorMessage';
import { PageLoader } from '../components/common/Spinner';
import { useAppData } from '../context/AppDataContext';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import * as transactionService from '../services/transactionService';
import { getErrorMessage } from '../services/api';

const LIMIT = 10;
const DEFAULT_FILTERS = { search: '', type: '', category: '', startDate: '', endDate: '', sortBy: 'date', order: 'desc' };

export default function Transactions() {
  const { refreshKey, bump, openTxForm } = useAppData();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ items: [], pagination: { page: 1, pages: 1, total: 0, limit: LIMIT } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(filters.search);

  // The top-bar search sends people here with ?search=...
  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) { setFilters((f) => ({ ...f, search: q })); setPage(1); }
  }, [searchParams]);

  // Fetch from the backend: filtering, sorting and pagination all happen in MongoDB.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    transactionService
      .list({
        page, limit: LIMIT, search: debouncedSearch, type: filters.type, category: filters.category,
        startDate: filters.startDate, endDate: filters.endDate, sortBy: filters.sortBy, order: filters.order,
      })
      .then((res) => {
        if (cancelled) return;
        // Deleted the last row of the last page? Go back one page.
        if (res.data.length === 0 && page > 1) { setPage((p) => p - 1); return; }
        setResult({ items: res.data, pagination: res.pagination });
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [page, debouncedSearch, filters.type, filters.category, filters.startDate, filters.endDate, filters.sortBy, filters.order, refreshKey]);

  const updateFilters = (changes) => { setFilters((f) => ({ ...f, ...changes })); setPage(1); };
  const resetFilters = () => { setFilters(DEFAULT_FILTERS); setPage(1); };

  const onSort = (field) => {
    if (filters.sortBy === field) updateFilters({ order: filters.order === 'asc' ? 'desc' : 'asc' });
    else updateFilters({ sortBy: field, order: 'desc' });
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await transactionService.remove(toDelete._id);
      toast.success('Transaction deleted');
      setToDelete(null);
      bump();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Object.keys(DEFAULT_FILTERS).some((k) => filters[k] !== DEFAULT_FILTERS[k]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
          <p className="text-sm text-slate-500">Search, filter and manage all your income and expenses.</p>
        </div>
        <button className="btn-primary" onClick={() => openTxForm()}><Plus className="h-4 w-4" /> Add transaction</button>
      </div>

      <TransactionFilters filters={filters} onChange={updateFilters} onReset={resetFilters} />
      <ErrorMessage message={error} />

      <div className="card overflow-hidden">
        {loading && result.items.length === 0 ? (
          <PageLoader text="Loading transactions..." />
        ) : result.items.length === 0 ? (
          <EmptyState
            title={hasFilters ? 'No matching transactions' : 'No transactions yet'}
            message={hasFilters ? 'Try changing or clearing your filters.' : 'Add your first transaction to get started.'}
            action={!hasFilters && <button className="btn-primary" onClick={() => openTxForm()}>Add transaction</button>}
          />
        ) : (
          <div className={loading ? 'opacity-60 transition' : 'transition'}>
            <TransactionTable
              items={result.items}
              sortBy={filters.sortBy}
              order={filters.order}
              onSort={onSort}
              onEdit={(t) => openTxForm(t)}
              onDelete={setToDelete}
            />
            <Pagination {...result.pagination} onChange={setPage} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete transaction"
        message={toDelete ? `Delete "${toDelete.title}"? This cannot be undone.` : ''}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
