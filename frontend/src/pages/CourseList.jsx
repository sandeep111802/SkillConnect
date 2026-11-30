import { useEffect, useState } from 'react';
import { fetchCourses, fetchMyEnrollments, getErrorMessage } from '../api/client.js';
import CourseCard from '../components/CourseCard.jsx';
import Message from '../components/Message.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function CourseList() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load courses; re-run (debounced) whenever the search text changes
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await fetchCourses(search.trim());
        if (!cancelled) {
          setCourses(data);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load courses'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  // Which courses is this student already enrolled in?
  useEffect(() => {
    if (user?.role !== 'STUDENT') return;
    fetchMyEnrollments(user.id)
      .then((list) => setEnrolledIds(new Set(list.map((e) => e.courseId))))
      .catch(() => {});
  }, [user]);

  return (
    <section>
      <div className="page-header">
        <h2>Available Courses</h2>
        <input
          className="search"
          type="search"
          placeholder="Search by name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search courses"
        />
      </div>
      <Message type="error">{error}</Message>
      {loading && <p className="muted">Loading courses...</p>}
      {!loading && !error && courses.length === 0 && <p className="muted">No courses found.</p>}
      <div className="grid">
        {courses.map((c) => (
          <CourseCard key={c.id} course={c} enrolled={enrolledIds.has(c.id)} />
        ))}
      </div>
    </section>
  );
}
