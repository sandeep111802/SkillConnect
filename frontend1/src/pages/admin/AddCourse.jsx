import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createCourse, getErrorMessage } from '../../api/client.js';
import CourseForm from '../../components/CourseForm.jsx';

export default function AddCourse() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (payload) => {
    setSaving(true);
    setError('');
    try {
      await createCourse(payload);
      navigate('/admin/courses', { state: { message: 'Course added.' } });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add the course'));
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
          <h1>Add a course</h1>
          <p className="muted">Fill in the details students will see in the catalogue.</p>
        </div>
      </header>
      <CourseForm submitLabel="Add course" saving={saving} serverError={error} onSubmit={handleSubmit} cancelTo="/admin/courses" />
    </section>
  );
}
