import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { homeFor } from '../utils/theme.js';

/** Redirects to login when logged out; optionally restricts a page to one role. */
export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return <Navigate to={pathname.startsWith('/admin') ? '/admin/login' : '/login'} replace />;
  if (role && user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return children;
}
