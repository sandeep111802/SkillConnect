import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AdminLayout from './AdminLayout.jsx';
import Navbar from './Navbar.jsx';

/** Picks the page shell by role: sidebar for admins, top bar for students. */
export default function AppShell() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (user.role === 'ADMIN') return <AdminLayout />;
  return (
    <>
      <Navbar />
      <main className="container">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
    </>
  );
}
