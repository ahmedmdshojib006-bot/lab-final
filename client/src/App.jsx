import { useEffect, useState } from 'react';
import api from './api/client';

export default function App() {
  const [vehicles, setVehicles] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    api.get('/auth/me').then((res) => setCurrentUser(res.data.user)).catch(() => {});
    api.get('/vehicles').then((res) => setVehicles(res.data.vehicles || [])).catch(() => {});
  }, []);

  return (
    <div className="container">
      <header className="topbar">
        <h1>Team 5: Vehicle Rental (Shared Skeleton)</h1>
        {currentUser && (
          <span className="badge">
            Stub User: {currentUser.name} ({currentUser.role})
          </span>
        )}
      </header>
      <main className="card">
        <h2>Seeded Vehicles ({vehicles.length})</h2>
        <ul>
          {vehicles.map((v) => (
            <li key={v._id}>
              {v.name} — {v.type} — ৳{v.daily_rate}/day ({v.available ? 'Available' : 'Unavailable'})
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
