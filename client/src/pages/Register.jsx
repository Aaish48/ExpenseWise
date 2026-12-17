import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthShell from '../components/common/AuthShell';
import Field from '../components/common/Field';
import ErrorMessage from '../components/common/ErrorMessage';
import { Spinner } from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    setServerError('');
    try {
      await register({ name: form.name.trim(), email: form.email, password: form.password });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setServerError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start tracking your money in under a minute."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-indigo-600 hover:underline">Log in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ErrorMessage message={serverError} />
        <Field label="Full name" htmlFor="name" error={errors.name}>
          <input id="name" className="input" placeholder="Jane Doe" value={form.name} onChange={set('name')} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email}>
          <input id="email" type="email" autoComplete="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password}>
          <input id="password" type="password" autoComplete="new-password" className="input" placeholder="At least 6 characters" value={form.password} onChange={set('password')} />
        </Field>
        <Field label="Confirm password" htmlFor="confirm" error={errors.confirm}>
          <input id="confirm" type="password" autoComplete="new-password" className="input" placeholder="Repeat password" value={form.confirm} onChange={set('confirm')} />
        </Field>
        <button className="btn-primary w-full" disabled={loading}>
          {loading && <Spinner className="h-4 w-4 !text-white" />} Create account
        </button>
      </form>
    </AuthShell>
  );
}
