import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function calculateDays(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  const start = new Date(`${startStr}T00:00:00.000Z`);
  const end = new Date(`${endStr}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.round((end - start) / MS_PER_DAY) + 1;
}

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [startDate, setStartDate] = useState(getTodayString());
  const [endDate, setEndDate] = useState(getTodayString());
  const [submitting, setSubmitting] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    api
      .get('/vehicles')
      .then((res) => setVehicles(res.data.vehicles || []))
      .catch(() => setVehicles([]))
      .finally(() => setLoading(false));
  }, []);

  function openBookingForm(vehicle) {
    const today = getTodayString();
    setSelectedVehicle(vehicle);
    setStartDate(today);
    setEndDate(today);
    setBookingFeedback({ type: '', text: '' });
  }

  async function handleBookSubmit(e) {
    e.preventDefault();
    if (!selectedVehicle) return;

    setBookingFeedback({ type: '', text: '' });
    const days = calculateDays(startDate, endDate);
    if (days < 1) {
      return setBookingFeedback({ type: 'error', text: 'End date cannot be before start date.' });
    }
    if (days > 7) {
      return setBookingFeedback({ type: 'error', text: 'Maximum booking duration is 7 days.' });
    }

    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        vehicleId: selectedVehicle._id,
        start_date: startDate,
        end_date: endDate
      });
      setBookingFeedback({
        type: 'success',
        text: `Booked ${selectedVehicle.name} for ${days} ${days === 1 ? 'day' : 'days'} (Total: ৳${res.data.booking.total_price}).`
      });
    } catch (err) {
      setBookingFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Booking failed.'
      });
    } finally {
      setSubmitting(false);
    }
  }

  const previewDays = calculateDays(startDate, endDate);
  const previewPrice =
    selectedVehicle && previewDays >= 1 && previewDays <= 7
      ? previewDays * selectedVehicle.daily_rate
      : null;

  return (
    <div className="stack-lg">
      <section className="hero card">
        <div>
          <h1>Team 5 — Vehicle Rental Shop</h1>
          <p className="muted">
            {isAuthenticated
              ? `Welcome back, ${user.name} (${user.role}). Browse available bikes & cars, book a date range, or manage your bookings.`
              : 'Sign up or log in to book bikes & cars, manage your bookings, or administer the fleet.'}
          </p>
        </div>
        <div className="hero-actions">
          {isAuthenticated ? (
            <>
              <Link to="/bookings" className="btn btn-primary">
                My Bookings
              </Link>
              <Link to="/profile" className="btn btn-secondary">
                Go to Profile
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary">
                Login
              </Link>
              <Link to="/register" className="btn btn-secondary">
                Create Account
              </Link>
            </>
          )}
        </div>
      </section>

      {selectedVehicle && (
        <section className="card booking-panel">
          <div className="section-header">
            <div>
              <h2>Book {selectedVehicle.name}</h2>
              <p className="muted">
                {selectedVehicle.type} · ৳{selectedVehicle.daily_rate}/day · Maximum 7 days
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSelectedVehicle(null)}
            >
              Close
            </button>
          </div>

          {bookingFeedback.text && (
            <div
              className={`alert ${
                bookingFeedback.type === 'success' ? 'alert-success' : 'alert-error'
              }`}
            >
              {bookingFeedback.text}{' '}
              {bookingFeedback.type === 'success' && (
                <Link to="/bookings">View My Bookings →</Link>
              )}
            </div>
          )}

          <form onSubmit={handleBookSubmit} className="booking-form-row">
            <label className="field">
              <span>Start Date</span>
              <input
                type="date"
                min={getTodayString()}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>End Date</span>
              <input
                type="date"
                min={startDate || getTodayString()}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </label>

            <div className="booking-summary-box">
              <span className="muted">
                {previewDays >= 1 ? `${previewDays} ${previewDays === 1 ? 'day' : 'days'}` : 'Invalid range'}
              </span>
              <strong>
                {previewPrice !== null ? `৳${previewPrice}` : '—'}
              </strong>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        </section>
      )}

      <section className="card">
        <div className="section-header">
          <h2>Available Fleet</h2>
          <span className="muted">{vehicles.length} vehicles</span>
        </div>

        {loading ? (
          <p className="muted">Loading vehicles...</p>
        ) : (
          <div className="vehicle-grid">
            {vehicles.map((v) => (
              <div key={v._id} className="vehicle-card">
                <div className="vehicle-top">
                  <span className="type-chip">{v.type}</span>
                  <span className={`status-chip ${v.available ? 'ok' : 'off'}`}>
                    {v.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <h3>{v.name}</h3>
                <p className="rate">৳{v.daily_rate} / day</p>

                <div className="vehicle-card-actions">
                  {isAuthenticated ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-full"
                      disabled={!v.available}
                      onClick={() => openBookingForm(v)}
                    >
                      {v.available ? 'Book Now' : 'Unavailable'}
                    </button>
                  ) : (
                    <Link to="/login" className="btn btn-secondary btn-full">
                      Login to Book
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
