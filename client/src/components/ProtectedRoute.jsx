import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <div className="card">Checking session...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="card error-box">
        <h2>403 — Forbidden</h2>
        <p>
          Your account role is <strong>{user.role}</strong>. Only <strong>admin</strong> users can
          access vehicle management routes.
        </p>
      </div>
    );
  }

  return children;
}
