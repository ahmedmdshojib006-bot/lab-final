import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-dot" />
          Team 5 Vehicle Rental
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>
            Vehicles
          </NavLink>
          {isAuthenticated && <NavLink to="/bookings">My Bookings</NavLink>}
          {isAuthenticated && <NavLink to="/profile">Profile</NavLink>}
          {isAdmin && <NavLink to="/admin/vehicles">Manage Vehicles</NavLink>}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <span className={`role-pill ${user.role}`}>
                {user.name} · {user.role}
              </span>
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
