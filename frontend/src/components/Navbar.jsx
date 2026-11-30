import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { initialOf, roleLabel } from '../utils/theme.js';
import Brand from './Brand.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    const wasAdmin = user?.role === 'ADMIN';
    logout();
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Brand />
        {user && (
          <nav aria-label="Main">
            {user.role === 'STUDENT' && (
              <>
                <NavLink to="/courses">Courses</NavLink>
                <NavLink to="/my-enrollments">My Enrollments</NavLink>
              </>
            )}
            {user.role === 'ADMIN' && <NavLink to="/admin/courses">Manage Courses</NavLink>}
          </nav>
        )}
        {user && (
          <div className="navbar-user">
            <span className="avatar" aria-hidden="true">
              {initialOf(user.name)}
            </span>
            <span className="navbar-name">
              <strong>{user.name}</strong>
              <small>{roleLabel(user.role)}</small>
            </span>
            <button className="btn btn-ghost btn-small" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
