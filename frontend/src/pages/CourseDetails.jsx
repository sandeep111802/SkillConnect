import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { checkEnrollment, enrollInCourse, fetchCourse, getErrorMessage } from '../api/client.js';
import { formatFee } from '../components/CourseCard.jsx';
import Message from '../components/Message.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function CourseDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchCourse(id)
      .then((data) => !cancelled && setCourse(data))
      .catch((err) => !cancelled && setError(getErrorMessage(err, 'Could not load the course')))
      .finally(() => !cancelled && setLoading(false));

    if (user?.role === 'STUDENT') {
      checkEnrollment(user.id, id)
        .then((value) => !cancelled && setEnrolled(value))
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [id, user]);

  const handleEnroll = async () => {
    setError('');
    setSuccess('');
    setEnrolling(true);
    try {
      await enrollInCourse(course.id);
      setEnrolled(true);
      setSuccess('You have been enrolled successfully!');
    } catch (err) {
      setError(getErrorMessage(err, 'Enrollment failed'));
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <section>
      <Link to={user?.role === 'ADMIN' ? '/admin/courses' : '/courses'}>&larr; Back to courses</Link>
      <Message type="error">{error}</Message>
      <Message type="success">{success}</Message>
      {course && (
        <div className="details">
          <span className="tag">{course.category}</span>
          <h2>{course.title}</h2>
          <p>{course.description || 'No description provided.'}</p>
          <dl>
            <dt>Trainer</dt>
            <dd>{course.trainer}</dd>
            <dt>Duration</dt>
            <dd>{course.duration}</dd>
            <dt>Fee</dt>
            <dd>{formatFee(course.fee)}</dd>
          </dl>
          {user?.role === 'STUDENT' &&
            (enrolled ? (
              <p>
                <span className="tag tag-green">Enrolled</span>{' '}
                <Link to="/my-enrollments">View my enrollments</Link>
              </p>
            ) : (
              <button className="btn" onClick={handleEnroll} disabled={enrolling}>
                {enrolling ? 'Enrolling...' : 'Enroll now'}
              </button>
            ))}
        </div>
      )}
    </section>
  );
}
