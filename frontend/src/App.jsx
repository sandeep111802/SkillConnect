import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import CourseList from './pages/CourseList.jsx';
import CourseDetails from './pages/CourseDetails.jsx';
import MyEnrollments from './pages/MyEnrollments.jsx';
import AdminCourses from './pages/AdminCourses.jsx';
import { useAuth } from './context/AuthContext.jsx';

function Home() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ADMIN' ? '/admin/courses' : '/courses'} replace />;
}

export default function App() {
  const { pathname } = useLocation();
  const isAuthPage = ['/login', '/register', '/admin/login'].includes(pathname);

  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/courses" element={<ProtectedRoute><CourseList /></ProtectedRoute>} />
      <Route path="/courses/:id" element={<ProtectedRoute><CourseDetails /></ProtectedRoute>} />
      <Route path="/my-enrollments" element={<ProtectedRoute role="STUDENT"><MyEnrollments /></ProtectedRoute>} />
      <Route path="/admin/courses" element={<ProtectedRoute role="ADMIN"><AdminCourses /></ProtectedRoute>} />
      <Route path="*" element={<p className="container">Page not found.</p>} />
    </Routes>
  );

  if (isAuthPage) return routes;

  return (
    <>
      <Navbar />
      <main className="container">{routes}</main>
    </>
  );
}
