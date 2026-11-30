import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { checkEnrollment, fetchCourse, getErrorMessage } from '../../api/client.js';
import { formatFee } from '../../components/CourseCard.jsx';
import Confetti from '../../components/Confetti.jsx';
import Message from '../../components/Message.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { spineStyle } from '../../utils/theme.js';

/** Shown right after a successful enrollment. */
export default function EnrollmentSuccess() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchCourse(courseId), checkEnrollment(user.id, courseId)])
      .then(([c, e]) => {
        setCourse(c);
        setEnrolled(e);
      })
      .catch((err) => setError(getErrorMessage(err, 'Could not load this page')));
  }, [courseId, user.id]);

  if (error) return <Message type="error">{error}</Message>;
  if (!course) return <p className="muted">Loading...</p>;

  if (!enrolled) {
    return (
      <div className="empty">
        <h3>You are not enrolled in this course</h3>
        <p className="muted">Open the course to enroll.</p>
        <Link className="btn" to={`/courses/${course.id}`}>
          Go to course
        </Link>
      </div>
    );
  }

  return (
    <section>
      <Confetti />
      <header className="page-head success-head">
        <svg className="check-anim" viewBox="0 0 52 52" width="72" height="72" aria-hidden="true">
          <circle cx="26" cy="26" r="24" fill="none" />
          <path d="M14 27l8 8 16-17" fill="none" />
        </svg>
        <div>
          <h1>You are enrolled</h1>
          <p className="muted">Your pass for {course.title} is ready.</p>
        </div>
      </header>

      <article className="pass" style={spineStyle(course.category)}>
        <div className="pass-main">
          <span className="category-pill">{course.category}</span>
          <h2 className="pass-title">{course.title}</h2>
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
              <dt>Fee</dt>
              <dd>{formatFee(course.fee)}</dd>
            </div>
          </dl>
        </div>
        <aside className="pass-stub">
          <div className="stamp" role="img" aria-label="Enrolled">
            Enrolled
          </div>
          <Link className="btn btn-block" to="/my-enrollments">
            View My Enrollments
          </Link>
          <Link className="btn btn-secondary btn-block" to="/courses">
            Browse more courses
          </Link>
        </aside>
      </article>
    </section>
  );
}
