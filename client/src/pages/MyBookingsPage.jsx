import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toISOString().slice(0, 10);
}

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getBookingDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const startUtc = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const endUtc = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  return Math.round((endUtc - startUtc) / MS_PER_DAY) + 1;
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  async function loadBookings() {
    try {
      const res = await api.get('/bookings/my');
      setBookings(res.data.bookings || []);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load your bookings.'
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function handleCancel(bookingId) {
    setStatusMessage({ type: '', text: '' });
    setCancellingId(bookingId);
    try {
      const res = await api.patch(`/bookings/${bookingId}/cancel`);
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? res.data.booking : b))
      );
      setStatusMessage({
        type: 'success',
        text: 'Booking cancelled successfully. Those dates are now available again.'
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Could not cancel booking.'
      });
    } finally {
      setCancellingId(null);
    }
  }

  const todayStr = getTodayDateString();

  return (
    <div className="stack-lg">
      <section className="card">
        <div className="section-header">
          <div>
            <h2>My Bookings</h2>
            <p className="muted">
              View your vehicle bookings or cancel an upcoming booking before its start date.
            </p>
          </div>
          <Link to="/" className="btn btn-primary">
            Book a Vehicle
          </Link>
        </div>

        {statusMessage.text && (
          <div
            className={`alert ${
              statusMessage.type === 'success' ? 'alert-success' : 'alert-error'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        {loading ? (
          <p className="muted">Loading your bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="empty-state">
            <p className="muted">You do not have any bookings yet.</p>
            <Link to="/" className="btn btn-secondary">
              Browse Vehicles
            </Link>
          </div>
        ) : (
          <div className="booking-list">
            {bookings.map((b) => {
              const startStr = formatDate(b.start_date);
              const endStr = formatDate(b.end_date);
              const days = getBookingDays(b.start_date, b.end_date);
              const canCancel = b.status === 'booked' && startStr > todayStr;

              return (
                <div key={b._id} className="booking-card">
                  <div className="booking-main">
                    <div className="booking-title-row">
                      <h3>{b.vehicle?.name || 'Vehicle'}</h3>
                      {b.vehicle?.type && <span className="type-chip">{b.vehicle.type}</span>}
                      <span className={`booking-status status-${b.status}`}>{b.status}</span>
                    </div>
                    <p className="muted booking-dates">
                      {startStr} to {endStr} ({days} {days === 1 ? 'day' : 'days'})
                      {b.vehicle?.daily_rate ? ` · ৳${b.vehicle.daily_rate}/day` : ''}
                    </p>
                  </div>

                  <div className="booking-actions">
                    <div className="booking-price">
                      <span className="muted">Total</span>
                      <strong>৳{b.total_price}</strong>
                    </div>

                    {canCancel ? (
                      <button
                        type="button"
                        className="btn btn-danger"
                        disabled={cancellingId === b._id}
                        onClick={() => handleCancel(b._id)}
                      >
                        {cancellingId === b._id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    ) : b.status === 'booked' ? (
                      <span className="muted small-note">Started / Today (cannot cancel)</span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
