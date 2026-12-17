import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from './Spinner';

// Pages that need a logged-in user.
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center"><PageLoader /></div>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

// Login/Register: logged-in users are sent to the dashboard.
export function PublicRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center"><PageLoader /></div>;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
