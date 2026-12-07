import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const PHONE_REGEX = /^01\d{9}$/;

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [roleCheckResult, setRoleCheckResult] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', text: '' });

    if (name.trim().length < 2) {
      return setStatus({ type: 'error', text: 'Name must be at least 2 characters.' });
    }
    if (!PHONE_REGEX.test(phone.trim())) {
      return setStatus({ type: 'error', text: 'Phone number must be 11 digits starting with 01.' });
    }

    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      setStatus({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile.'
      });
    } finally {
      setSaving(false);
    }
  }

  async function testVehicleManagementRoute() {
    setRoleCheckResult('');
    try {
      const res = await api.post('/vehicles', {
        name: 'Test Vehicle',
        type: 'Bike',
        daily_rate: 1000
      });
      setRoleCheckResult(`HTTP ${res.status}: ${res.data.message}`);
    } catch (err) {
      const code = err.response?.status || 'ERR';
      const msg = err.response?.data?.message || err.message;
      setRoleCheckResult(`HTTP ${code}: ${msg}`);
    }
  }

  return (
    <div className="profile-layout">
      <section className="card">
        <h2>My Profile</h2>
        <p className="muted">
          You can update your <strong>name</strong> and <strong>phone</strong>. Your{' '}
          <strong>email</strong> and <strong>role</strong> are read-only and enforced by the server.
        </p>

        {status.text && (
          <div className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`}>
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="field">
            <span>Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Phone Number</span>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              maxLength={11}
              required
            />
          </label>

          <label className="field">
            <span>Email (locked)</span>
            <input type="email" value={user?.email || ''} disabled />
          </label>

          <label className="field">
            <span>Role (locked)</span>
            <input type="text" value={user?.role || ''} disabled />
          </label>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Update Profile'}
          </button>
        </form>
      </section>

      <section className="card">
        <h3>Role Access Check (F2)</h3>
        <p className="muted">
          Verify that <code>POST /api/vehicles</code> returns <strong>403 Forbidden</strong> for
          customers and allows admins past the role guard.
        </p>
        <button type="button" className="btn btn-secondary" onClick={testVehicleManagementRoute}>
          Test POST /api/vehicles
        </button>
        {roleCheckResult && <div className="code-output">{roleCheckResult}</div>}
      </section>
    </div>
  );
}
