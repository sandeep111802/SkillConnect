import { useRef } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import useActivePill from '../hooks/useActivePill.js';
import { useAuth } from '../context/AuthContext.jsx';
import { initialOf } from '../utils/theme.js';
import Brand from './Brand.jsx';

/** Sidebar shell for all admin pages. */
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const navRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  // "All courses" stays highlighted on the edit and delete pages too
  const coursesActive = pathname === '/admin/courses' || /^\/admin\/courses\/\d+/.test(pathname);

  useActivePill(navRef, pathname);

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <Brand to="/admin" light />
        <nav aria-label="Admin" ref={navRef}>
          <NavLink to="/admin" end>
            Dashboard
          </NavLink>
          <NavLink to="/admin/courses" className={coursesActive ? 'active' : undefined}>
            All courses
          </NavLink>
          <NavLink to="/admin/courses/new">Add course</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <div className="sidebar-user">
          <span className="avatar avatar-light" aria-hidden="true">
            {initialOf(user.name)}
          </span>
          <span className="navbar-name">
            <strong>{user.name}</strong>
            <small>Admin</small>
          </span>
          <button className="btn btn-small btn-secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
