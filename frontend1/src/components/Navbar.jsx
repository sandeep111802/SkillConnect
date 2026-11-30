import { useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import useActivePill from '../hooks/useActivePill.js';
import { useAuth } from '../context/AuthContext.jsx';
import { initialOf, roleLabel } from '../utils/theme.js';
import Brand from './Brand.jsx';

/** Top navigation for students. Admins use the sidebar layout instead. */
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const navRef = useRef(null);
  useActivePill(navRef, pathname);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Brand to="/dashboard" />
        <nav aria-label="Main" ref={navRef}>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/courses">Courses</NavLink>
          <NavLink to="/my-enrollments">My Enrollments</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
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
      </div>
    </header>
  );
}
