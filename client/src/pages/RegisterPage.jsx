import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PHONE_REGEX = /^01\d{9}$/;

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      return setError('Name must be at least 2 characters.');
    }
    if (!PHONE_REGEX.test(form.phone.trim())) {
      return setError('Phone number must be 11 digits starting with 01 (e.g. 01712345678).');
    }
    if (form.password.length < 8) {
      return setError('Password must be at least 8 characters.');
    }

    setSubmitting(true);
    try {
      await register(form);
      navigate('/login', {
        state: { message: 'Account registered successfully! Please log in.' }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-card card">
      <h2>Create Customer Account</h2>
      <p className="muted">Register with your name, unique email, 11-digit phone (01...), and password.</p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-stack">
        <label className="field">
          <span>Full Name</span>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Rahim Ahmed"
            required
          />
        </label>

        <label className="field">
          <span>Email Address</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="field">
          <span>Phone Number (11 digits starting with 01)</span>
          <input
            type="text"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="01712345678"
            maxLength={11}
            required
          />
        </label>

        <label className="field">
          <span>Password (minimum 8 characters)</span>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="••••••••"
            minLength={8}
            required
          />
        </label>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>

      <p className="auth-footer">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
