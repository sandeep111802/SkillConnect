import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteCourse, fetchCourse, getErrorMessage } from '../../api/client.js';
import { formatFee } from '../../components/CourseCard.jsx';
import Message from '../../components/Message.jsx';

/** Confirmation page before a course is removed. */
export default function DeleteCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourse(id)
      .then(setCourse)
      .catch((err) => setLoadError(getErrorMessage(err, 'Could not load the course')));
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await deleteCourse(id);
      navigate('/admin/courses', { state: { message: 'Course deleted.' } });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete the course'));
      setDeleting(false);
    }
  };

  return (
    <section>
      <Link className="back-link" to="/admin/courses">
        Back to all courses
      </Link>
      <header className="page-head">
        <div>
          <h1>Delete course</h1>
          <p className="muted">Review the course before you remove it.</p>
        </div>
      </header>
      <Message type="error">{loadError}</Message>
      <Message type="error">{error}</Message>

      {course && (
        <div className="panel panel-danger">
          <h2>{course.title}</h2>
          <p className="muted">
            {course.category}, taught by {course.trainer}, {course.duration}, {formatFee(course.fee)}
          </p>
          <p>
            This removes the course from the catalogue and cannot be undone. Students who already enrolled keep their
            enrollment record.
          </p>
          <div className="actions">
            <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete course'}
            </button>
            <Link className="btn btn-secondary" to="/admin/courses">
              Keep course
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
