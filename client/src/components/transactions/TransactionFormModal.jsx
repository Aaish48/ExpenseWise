import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Field from '../common/Field';
import { Spinner } from '../common/Spinner';
import { useToast } from '../../context/ToastContext';
import * as transactionService from '../../services/transactionService';
import { getErrorMessage, getFieldErrors } from '../../services/api';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/constants';
import { toInputDate, todayInput } from '../../utils/format';

const emptyForm = () => ({ title: '', amount: '', type: 'expense', category: '', date: todayInput(), description: '' });

// Used for both "Add" (transaction = null) and "Edit".
export default function TransactionFormModal({ open, transaction, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(emptyForm());
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      transaction
        ? {
            title: transaction.title,
            amount: String(transaction.amount),
            type: transaction.type,
            category: transaction.category,
            date: toInputDate(transaction.date),
            description: transaction.description || '',
          }
        : emptyForm()
    );
  }, [open, transaction]);

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  // Changing the type resets the category because the lists differ.
  const changeType = (type) => setForm((f) => ({ ...f, type, category: '' }));

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.amount || Number(form.amount) <= 0) e.amount = 'Enter an amount greater than 0';
    if (!form.category) e.category = 'Select a category';
    if (!form.date) e.date = 'Select a date';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      const payload = { ...form, title: form.title.trim(), amount: Number(form.amount) };
      if (transaction) await transactionService.update(transaction._id, payload);
      else await transactionService.create(payload);
      toast.success(transaction ? 'Transaction updated' : 'Transaction added');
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
    <Modal open={open} title={transaction ? 'Edit transaction' : 'Add transaction'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          {['expense', 'income'].map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => changeType(t)}
              className={`rounded-lg py-2 text-sm font-semibold capitalize transition ${
                form.type === t
                  ? t === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'bg-white text-red-600 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <Field label="Title" htmlFor="title" error={errors.title}>
          <input id="title" className="input" value={form.title} maxLength={100} placeholder="e.g. Groceries"
            onChange={(e) => setField('title', e.target.value)} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Amount" htmlFor="amount" error={errors.amount}>
            <input id="amount" type="number" step="0.01" min="0" className="input" value={form.amount} placeholder="0.00"
              onChange={(e) => setField('amount', e.target.value)} />
          </Field>
          <Field label="Date" htmlFor="date" error={errors.date}>
            <input id="date" type="date" className="input" value={form.date}
              onChange={(e) => setField('date', e.target.value)} />
          </Field>
        </div>

        <Field label="Category" htmlFor="category" error={errors.category}>
          <select id="category" className="input" value={form.category} onChange={(e) => setField('category', e.target.value)}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>

        <Field label="Description (optional)" htmlFor="description" error={errors.description}>
          <textarea id="description" rows={3} maxLength={500} className="input" value={form.description}
            placeholder="Add a note" onChange={(e) => setField('description', e.target.value)} />
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Spinner className="h-4 w-4 !text-white" />}
            {transaction ? 'Save changes' : 'Add transaction'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
