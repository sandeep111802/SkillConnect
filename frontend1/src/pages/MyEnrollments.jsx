import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCourses, fetchMyEnrollments, getErrorMessage } from '../api/client.js';
import Message from '../components/Message.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate, spineStyle } from '../utils/theme.js';

export default function MyEnrollments() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Courses are only used to colour each row with its category; ignore failures.
    Promise.all([fetchMyEnrollments(user.id), fetchCourses().catch(() => [])])
      .then(([list, courses]) => {
        setEnrollments(list);
        setCategories(Object.fromEntries(courses.map((c) => [c.id, c.category])));
      })
      .catch((err) => setError(getErrorMessage(err, 'Could not load your enrollments')))
      .finally(() => setLoading(false));
  }, [user.id]);

  return (
    <section>
      <header className="page-head">
        <div>
          <h1>My Enrollments</h1>
          <p className="muted">
            {loading ? 'Loading...' : `${enrollments.length} ${enrollments.length === 1 ? 'course' : 'courses'} joined`}
          </p>
        </div>
      </header>

      <Message type="error">{error}</Message>

      {!loading && !error && enrollments.length === 0 && (
        <div className="empty">
          <h3>You have not enrolled in any course yet</h3>
          <p className="muted">Pick a course and it will show up here.</p>
          <Link className="btn" to="/courses">
            Browse courses
          </Link>
        </div>
      )}

      <div className="rows">
        {enrollments.map((e) => (
          <article className="pass-row" key={e.id} style={spineStyle(categories[e.courseId] ?? e.courseTitle)}>
            <div className="pass-row-main">
              <h3>
                <Link to={`/courses/${e.courseId}`}>{e.courseTitle}</Link>
              </h3>
              <p className="muted">Enrolled on {formatDate(e.enrollmentDate)}</p>
            </div>
            <div className="pass-row-stub">
              <span className="badge badge-ok">{e.status === 'ENROLLED' ? 'Enrolled' : e.status}</span>
              <Link className="btn btn-small btn-secondary" to={`/courses/${e.courseId}`}>
                View course
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
