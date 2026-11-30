import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchCourse, getErrorMessage, updateCourse } from '../../api/client.js';
import CourseForm from '../../components/CourseForm.jsx';
import Message from '../../components/Message.jsx';

export default function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourse(id)
      .then(setCourse)
      .catch((err) => setLoadError(getErrorMessage(err, 'Could not load the course')));
  }, [id]);

  const handleSubmit = async (payload) => {
    setSaving(true);
    setError('');
    try {
      await updateCourse(id, payload);
      navigate('/admin/courses', { state: { message: 'Course updated.' } });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update the course'));
      setSaving(false);
    }
  };

  return (
    <section>
      <Link className="back-link" to="/admin/courses">
        Back to all courses
      </Link>
      <header className="page-head">
        <div>
          <h1>Edit course</h1>
          <p className="muted">{course ? course.title : 'Loading...'}</p>
        </div>
      </header>
      <Message type="error">{loadError}</Message>
      {course && (
        <CourseForm
          initial={{
            title: course.title,
            category: course.category,
            description: course.description || '',
            duration: course.duration,
            trainer: course.trainer,
            fee: String(course.fee),
          }}
          submitLabel="Save changes"
          saving={saving}
          serverError={error}
          onSubmit={handleSubmit}
          cancelTo="/admin/courses"
        />
      )}
    </section>
  );
}
