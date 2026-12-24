import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { status, sessionExpired } = useAuth();

  if (status === 'loading') return <p>Loading…</p>;

  if (status === 'guest') {
    return (
      <Navigate to="/login" replace
        state={sessionExpired ? { note: 'Session expired. Please log in again.' } : undefined}
      />
    );
  }

  return <Outlet />;
}