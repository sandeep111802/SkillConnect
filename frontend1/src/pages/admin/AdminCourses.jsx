import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { fetchCourses, getErrorMessage } from '../../api/client.js';
import { formatFee } from '../../components/CourseCard.jsx';
import Message from '../../components/Message.jsx';
import { categoryTheme } from '../../utils/theme.js';

/** All courses (view, search, jump to edit or delete). */
export default function AdminCourses() {
  const location = useLocation();
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses()
      .then(setCourses)
      .catch((err) => setError(getErrorMessage(err, 'Could not load courses')))
      .finally(() => setLoading(false));
  }, []);

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) => [c.title, c.category, c.trainer].some((v) => v.toLowerCase().includes(q)));
  }, [courses, filter]);

  return (
    <section>
      <header className="page-head">
        <div>
          <h1>All courses</h1>
          <p className="muted">{loading ? 'Loading...' : `${courses.length} in the catalogue`}</p>
        </div>
        <Link className="btn" to="/admin/courses/new">
          Add a course
        </Link>
      </header>

      <Message type="success">{location.state?.message}</Message>
      <Message type="error">{error}</Message>

      <div className="table-head">
        <input
          className="filter"
          type="search"
          placeholder="Filter by title, category or trainer"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter courses"
        />
      </div>

      {!loading && courses.length === 0 && (
        <div className="empty">
          <h3>No courses yet</h3>
          <p className="muted">Add the first course to start the catalogue.</p>
        </div>
      )}
      {!loading && courses.length > 0 && shown.length === 0 && <p className="muted">No courses match this filter.</p>}

      {shown.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Trainer</th>
                <th>Duration</th>
                <th className="num">Fee</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link to={`/courses/${c.id}`}>{c.title}</Link>
                  </td>
                  <td>
                    <span className="dot" style={{ background: categoryTheme(c.category).bg }} />
                    {c.category}
                  </td>
                  <td>{c.trainer}</td>
                  <td>{c.duration}</td>
                  <td className="num">{formatFee(c.fee)}</td>
                  <td className="actions">
                    <Link className="btn btn-small btn-secondary" to={`/admin/courses/${c.id}/edit`}>
                      Edit
                    </Link>
                    <Link className="btn btn-small btn-danger" to={`/admin/courses/${c.id}/delete`}>
                      Delete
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
