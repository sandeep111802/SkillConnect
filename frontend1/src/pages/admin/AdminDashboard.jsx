import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCourses, getErrorMessage } from '../../api/client.js';
import { formatFee } from '../../components/CourseCard.jsx';
import CountUp from '../../components/CountUp.jsx';
import Message from '../../components/Message.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { categoryTheme } from '../../utils/theme.js';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses()
      .then(setCourses)
      .catch((err) => setError(getErrorMessage(err, 'Could not load courses')))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const categories = new Set(courses.map((c) => c.category)).size;
    const avg = courses.length ? courses.reduce((sum, c) => sum + Number(c.fee), 0) / courses.length : 0;
    return { categories, avg };
  }, [courses]);

  const recent = useMemo(() => [...courses].sort((a, b) => b.id - a.id).slice(0, 5), [courses]);

  return (
    <section>
      <header className="page-head">
        <div>
          <h1>Admin dashboard</h1>
          <p className="muted">Signed in as {user.name}.</p>
        </div>
        <Link className="btn" to="/admin/courses/new">
          Add a course
        </Link>
      </header>

      <Message type="error">{error}</Message>

      <div className="strip">
        <div>
          <strong>{loading ? '–' : <CountUp value={courses.length} />}</strong>
          <span>courses in the catalogue</span>
        </div>
        <div>
          <strong>{loading ? '–' : <CountUp value={stats.categories} />}</strong>
          <span>categories</span>
        </div>
        <div>
          <strong>{loading ? '–' : <CountUp value={stats.avg} format={formatFee} />}</strong>
          <span>average fee</span>
        </div>
      </div>

      <div className="section-head">
        <h2>Recently added</h2>
        <Link to="/admin/courses">View all courses</Link>
      </div>

      {!loading && courses.length === 0 && (
        <div className="empty">
          <h3>No courses yet</h3>
          <p className="muted">Add the first course to start the catalogue.</p>
          <Link className="btn" to="/admin/courses/new">
            Add a course
          </Link>
        </div>
      )}

      {recent.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Trainer</th>
                <th className="num">Fee</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {recent.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link to={`/courses/${c.id}`}>{c.title}</Link>
                  </td>
                  <td>
                    <span className="dot" style={{ background: categoryTheme(c.category).bg }} />
                    {c.category}
                  </td>
                  <td>{c.trainer}</td>
                  <td className="num">{formatFee(c.fee)}</td>
                  <td className="actions">
                    <Link className="btn btn-small btn-secondary" to={`/admin/courses/${c.id}/edit`}>
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
