import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SEED_ACCOUNTS = [
  { label: 'Admin', email: 'admin@rental.com', password: 'Password123!' },
  { label: 'Customer 1 (Rahim)', email: 'rahim@rental.com', password: 'Password123!' },
  { label: 'Customer 2 (Karim)', email: 'karim@rental.com', password: 'Password123!' },
  { label: 'Customer 3 (Nusrat)', email: 'nusrat@rental.com', password: 'Password123!' }
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const infoMessage = location.state?.message;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillSeedAccount(account) {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  }

  return (
    <div className="auth-card card">
      <h2>Sign In</h2>
      <p className="muted">Log in with your email and password to start a JWT session.</p>

      {infoMessage && <div className="alert alert-success">{infoMessage}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-stack">
        <label className="field">
          <span>Email Address</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="rahim@rental.com"
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </label>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Signing In...' : 'Log In'}
        </button>
      </form>

      <div className="demo-accounts">
        <span className="demo-title">Seeded Demo Accounts (click to fill):</span>
        <div className="demo-grid">
          {SEED_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              className="btn btn-outline"
              onClick={() => fillSeedAccount(acc)}
            >
              {acc.label}
            </button>
          ))}
        </div>
      </div>

      <p className="auth-footer">
        Don&apos;t have an account? <Link to="/register">Sign up</Link>
      </p>
    </div>
  );
}
