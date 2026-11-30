import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { checkEnrollment, enrollInCourse, fetchCourse, getErrorMessage } from '../api/client.js';
import { formatFee } from '../components/CourseCard.jsx';
import Message from '../components/Message.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { spineStyle } from '../utils/theme.js';

export default function CourseDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');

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
    setEnrolling(true);
    try {
      await enrollInCourse(course.id);
      navigate(`/enrolled/${course.id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Enrollment failed'));
      setEnrolling(false);
    }
  };

  const backTo = user?.role === 'ADMIN' ? '/admin/courses' : '/courses';

  if (loading) return <p className="muted">Loading course...</p>;

  return (
    <section>
      <Link className="back-link" to={backTo}>
        Back to courses
      </Link>
      <Message type="error">{error}</Message>

      {course && (
        <article className="pass" style={spineStyle(course.category)}>
          <div className="pass-main">
            <span className="category-pill">{course.category}</span>
            <h1>{course.title}</h1>
            <p className="pass-desc">{course.description || 'No description has been added for this course yet.'}</p>
            <dl className="facts">
              <div>
                <dt>Trainer</dt>
                <dd>{course.trainer}</dd>
              </div>
              <div>
                <dt>Duration</dt>
                <dd>{course.duration}</dd>
              </div>
              <div>
                <dt>Course ID</dt>
                <dd>{course.id}</dd>
              </div>
            </dl>
          </div>

          <aside className="pass-stub">
            <p className="stub-label">Course fee</p>
            <p className="stub-fee">{formatFee(course.fee)}</p>

            {user?.role === 'STUDENT' &&
              (enrolled ? (
                <>
                  <div className="stamp" role="img" aria-label="You are enrolled">
                    Enrolled
                  </div>
                  <Link className="btn btn-secondary btn-block" to="/my-enrollments">
                    View My Enrollments
                  </Link>
                </>
              ) : (
                <button className="btn btn-block" onClick={handleEnroll} disabled={enrolling}>
                  {enrolling ? 'Enrolling...' : 'Enroll now'}
                </button>
              ))}
            {user?.role === 'ADMIN' && (
              <>
                <Link className="btn btn-block" to={`/admin/courses/${course.id}/edit`}>
                  Edit course
                </Link>
                <Link className="btn btn-secondary btn-block" to={`/admin/courses/${course.id}/delete`}>
                  Delete course
                </Link>
              </>
            )}
          </aside>
        </article>
      )}
    </section>
  );
}
