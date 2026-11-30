import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { homeFor } from './utils/theme.js';
import AdminLogin from './pages/AdminLogin.jsx';
import CourseDetails from './pages/CourseDetails.jsx';
import CourseList from './pages/CourseList.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import MyEnrollments from './pages/MyEnrollments.jsx';
import NotFound from './pages/NotFound.jsx';
import Profile from './pages/Profile.jsx';
import Register from './pages/Register.jsx';
import AddCourse from './pages/admin/AddCourse.jsx';
import AdminCourses from './pages/admin/AdminCourses.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import DeleteCourse from './pages/admin/DeleteCourse.jsx';
import EditCourse from './pages/admin/EditCourse.jsx';
import EnrollmentSuccess from './pages/student/EnrollmentSuccess.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';

function Home() {
  const { user } = useAuth();
  return user ? <Navigate to={homeFor(user)} replace /> : <Landing />;
}

const student = (page) => <ProtectedRoute role="STUDENT">{page}</ProtectedRoute>;
const admin = (page) => <ProtectedRoute role="ADMIN">{page}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      {/* Pages without the app shell */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Logged-in pages: top bar for students, sidebar for admins */}
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={student(<StudentDashboard />)} />
        <Route path="/courses" element={<CourseList />} />
        <Route path="/courses/:id" element={<CourseDetails />} />
        <Route path="/enrolled/:courseId" element={student(<EnrollmentSuccess />)} />
        <Route path="/my-enrollments" element={student(<MyEnrollments />)} />
        <Route path="/profile" element={<Profile />} />

        <Route path="/admin" element={admin(<AdminDashboard />)} />
        <Route path="/admin/courses" element={admin(<AdminCourses />)} />
        <Route path="/admin/courses/new" element={admin(<AddCourse />)} />
        <Route path="/admin/courses/:id/edit" element={admin(<EditCourse />)} />
        <Route path="/admin/courses/:id/delete" element={admin(<DeleteCourse />)} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
