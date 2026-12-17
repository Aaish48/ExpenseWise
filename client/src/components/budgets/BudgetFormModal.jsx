import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Field from '../common/Field';
import { Spinner } from '../common/Spinner';
import { useToast } from '../../context/ToastContext';
import * as budgetService from '../../services/budgetService';
import { getErrorMessage, getFieldErrors } from '../../services/api';
import { EXPENSE_CATEGORIES } from '../../utils/constants';
import { monthLabel } from '../../utils/format';

// Add (budget = null) or edit a budget for the selected month.
export default function BudgetFormModal({ open, budget, period, onClose, onSaved }) {
  const toast = useToast();
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setCategory(budget ? budget.category : '');
    setAmount(budget ? String(budget.amount) : '');
  }, [open, budget]);

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!category) e.category = 'Select a category';
    if (!amount || Number(amount) <= 0) e.amount = 'Enter an amount greater than 0';
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      const payload = { category, amount: Number(amount), month: period.month, year: period.year };
      if (budget) await budgetService.update(budget._id, payload);
      else await budgetService.create(payload);
      toast.success(budget ? 'Budget updated' : 'Budget created');
      onSaved?.();
      onClose();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} title={budget ? 'Edit budget' : 'Set a budget'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <p className="rounded-xl bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
          Budget period: <strong>{monthLabel(period.month, period.year)}</strong>
        </p>
        <Field label="Category" htmlFor="b-category" error={errors.category}>
          <select id="b-category" className="input" value={category} disabled={!!budget}
            onChange={(e) => setCategory(e.target.value)}>
            <option value="">Select category</option>
            {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Budget amount" htmlFor="b-amount" error={errors.amount}>
          <input id="b-amount" type="number" step="0.01" min="0" className="input" value={amount} placeholder="0.00"
            onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Spinner className="h-4 w-4 !text-white" />}
            {budget ? 'Save changes' : 'Create budget'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
