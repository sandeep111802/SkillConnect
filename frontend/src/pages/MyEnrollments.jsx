import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyEnrollments, getErrorMessage } from '../api/client.js';
import Message from '../components/Message.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function MyEnrollments() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyEnrollments(user.id)
      .then(setEnrollments)
      .catch((err) => setError(getErrorMessage(err, 'Could not load your enrollments')))
      .finally(() => setLoading(false));
  }, [user.id]);

  return (
    <section>
      <h2>My Enrollments</h2>
      <Message type="error">{error}</Message>
      {loading && <p className="muted">Loading...</p>}
      {!loading && !error && enrollments.length === 0 && (
        <p className="muted">
          You have not enrolled in any course yet. <Link to="/courses">Browse courses</Link>
        </p>
      )}
      {enrollments.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Course</th>
              <th>Enrolled on</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map((e) => (
              <tr key={e.id}>
                <td>
                  <Link to={`/courses/${e.courseId}`}>{e.courseTitle}</Link>
                </td>
                <td>{e.enrollmentDate}</td>
                <td>
                  <span className="tag tag-green">{e.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
