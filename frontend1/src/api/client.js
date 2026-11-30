import axios from 'axios';

const STORAGE_KEY = 'skillconnect_user';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const { token } = JSON.parse(stored);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Expired / invalid token on a protected call: clear session and go to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !url.startsWith('/api/auth/')) {
      let wasAdmin = false;
      try {
        wasAdmin = JSON.parse(localStorage.getItem(STORAGE_KEY))?.role === 'ADMIN';
      } catch {
        /* ignore */
      }
      localStorage.removeItem(STORAGE_KEY);
      window.location.assign(wasAdmin ? '/admin/login' : '/login');
    }
    return Promise.reject(error);
  }
);

/** Turns an axios error into a readable message. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error.response) return 'Cannot reach the server. Is the backend running?';
  const data = error.response.data;
  if (data?.errors) return Object.values(data.errors).join('. ');
  return data?.message || fallback;
}

export { STORAGE_KEY };

// ---- Auth ----
export const registerUser = (payload) => api.post('/api/auth/register', payload).then((r) => r.data);
export const loginUser = (payload) => api.post('/api/auth/login', payload).then((r) => r.data);
export const loginAdmin = (payload) => api.post('/api/auth/admin/login', payload).then((r) => r.data);

// ---- Profile ----
export const getMe = () => api.get('/api/auth/me').then((r) => r.data);
export const updateMe = (payload) => api.put('/api/auth/me', payload).then((r) => r.data);
export const changePassword = (payload) => api.put('/api/auth/me/password', payload);

// ---- Courses ----
export const fetchCourses = (search) =>
  api.get('/api/courses', { params: search ? { search } : {} }).then((r) => r.data);
export const fetchCourse = (id) => api.get(`/api/courses/${id}`).then((r) => r.data);
export const createCourse = (payload) => api.post('/api/courses', payload).then((r) => r.data);
export const updateCourse = (id, payload) => api.put(`/api/courses/${id}`, payload).then((r) => r.data);
export const deleteCourse = (id) => api.delete(`/api/courses/${id}`);

// ---- Enrollments ----
export const enrollInCourse = (courseId) => api.post('/api/enrollments', { courseId }).then((r) => r.data);
export const fetchMyEnrollments = (studentId) =>
  api.get(`/api/enrollments/student/${studentId}`).then((r) => r.data);
export const checkEnrollment = (studentId, courseId) =>
  api.get(`/api/enrollments/student/${studentId}/course/${courseId}`).then((r) => r.data.enrolled);
