import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/vehicles')
      .then((res) => setVehicles(res.data.vehicles || []))
      .catch(() => setVehicles([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="stack-lg">
      <section className="hero card">
        <div>
          <h1>Team 5 — Vehicle Rental Shop</h1>
          <p className="muted">
            {isAuthenticated
              ? `Welcome back, ${user.name} (${user.role}). Browse available bikes & cars or manage your profile.`
              : 'Sign up or log in to manage your profile, book bikes & cars, or administer the fleet.'}
          </p>
        </div>
        <div className="hero-actions">
          {isAuthenticated ? (
            <Link to="/profile" className="btn btn-primary">
              Go to Profile
            </Link>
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

      <section className="card">
        <div className="section-header">
          <h2>Available Fleet</h2>
          <span className="muted">{vehicles.length} seeded vehicles</span>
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
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
