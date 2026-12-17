import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { currentMonth } from '../utils/format';

const AppDataContext = createContext(null);

/**
 * Shared UI state for the logged-in area:
 *  - period: the month chosen in the top bar
 *  - refreshKey: pages refetch their data whenever this number changes (call bump() after any change)
 *  - txForm: the Add/Edit transaction modal (opened from anywhere)
 */
export function AppDataProvider({ children }) {
  const [period, setPeriod] = useState(currentMonth());
  const [refreshKey, setRefreshKey] = useState(0);
  const [txForm, setTxForm] = useState({ open: false, transaction: null });

  const bump = useCallback(() => setRefreshKey((k) => k + 1), []);
  const openTxForm = useCallback((transaction = null) => setTxForm({ open: true, transaction }), []);
  const closeTxForm = useCallback(() => setTxForm({ open: false, transaction: null }), []);

  const value = useMemo(
    () => ({ period, setPeriod, refreshKey, bump, txForm, openTxForm, closeTxForm }),
    [period, refreshKey, txForm, bump, openTxForm, closeTxForm]
  );
  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export const useAppData = () => useContext(AppDataContext);
