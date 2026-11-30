import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCourses, fetchMyEnrollments, getErrorMessage } from '../../api/client.js';
import CourseCard from '../../components/CourseCard.jsx';
import CountUp from '../../components/CountUp.jsx';
import Message from '../../components/Message.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatDate, spineStyle } from '../../utils/theme.js';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchCourses(), fetchMyEnrollments(user.id)])
      .then(([c, e]) => {
        setCourses(c);
        setEnrollments(e);
      })
      .catch((err) => setError(getErrorMessage(err, 'Could not load your dashboard')))
      .finally(() => setLoading(false));
  }, [user.id]);

  const enrolledIds = new Set(enrollments.map((e) => e.courseId));
  const categoryOf = Object.fromEntries(courses.map((c) => [c.id, c.category]));
  const toExplore = courses.filter((c) => !enrolledIds.has(c.id)).slice(0, 3);
  const firstName = user.name.split(' ')[0];

  return (
    <section>
      <header className="page-head">
        <div>
          <h1>Welcome back, {firstName}</h1>
          <p className="muted">Pick up where you left off, or find something new.</p>
        </div>
        <Link className="btn" to="/courses">
          Browse courses
        </Link>
      </header>

      <Message type="error">{error}</Message>

      <div className="strip">
        <div>
          <strong>{loading ? '–' : <CountUp value={enrollments.length} />}</strong>
          <span>courses you joined</span>
        </div>
        <div>
          <strong>{loading ? '–' : <CountUp value={courses.length} />}</strong>
          <span>courses available</span>
        </div>
        <div>
          <strong>{loading ? '–' : <CountUp value={Math.max(courses.length - enrollments.length, 0)} />}</strong>
          <span>still to explore</span>
        </div>
      </div>

      <div className="section-head">
        <h2>Your latest enrollments</h2>
        {enrollments.length > 0 && <Link to="/my-enrollments">See all</Link>}
      </div>
      {!loading && enrollments.length === 0 && (
        <div className="empty">
          <h3>No enrollments yet</h3>
          <p className="muted">Enroll in a course and it will show up here.</p>
        </div>
      )}
      <div className="rows">
        {enrollments.slice(0, 3).map((e) => (
          <article className="pass-row" key={e.id} style={spineStyle(categoryOf[e.courseId] ?? e.courseTitle)}>
            <div className="pass-row-main">
              <h3>
                <Link to={`/courses/${e.courseId}`}>{e.courseTitle}</Link>
              </h3>
              <p className="muted">Enrolled on {formatDate(e.enrollmentDate)}</p>
            </div>
            <div className="pass-row-stub">
              <span className="badge badge-ok">Enrolled</span>
            </div>
          </article>
        ))}
      </div>

      {toExplore.length > 0 && (
        <>
          <div className="section-head">
            <h2>Courses to explore</h2>
            <Link to="/courses">See all courses</Link>
          </div>
          <div className="grid">
            {toExplore.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
