import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createCourse, deleteCourse, fetchCourses, getErrorMessage, updateCourse } from '../api/client.js';
import { formatFee } from '../components/CourseCard.jsx';
import Message from '../components/Message.jsx';
import { isValid, validateCourse } from '../utils/validators.js';

const EMPTY_FORM = { title: '', category: '', description: '', duration: '', trainer: '', fee: '' };

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setCourses(await fetchCourses());
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load courses'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setErrors({});
  };

  const handleEdit = (course) => {
    setEditingId(course.id);
    setForm({
      title: course.title,
      category: course.category,
      description: course.description || '',
      duration: course.duration,
      trainer: course.trainer,
      fee: String(course.fee),
    });
    setErrors({});
    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const validation = validateCourse(form);
    setErrors(validation);
    if (!isValid(validation)) return;

    const payload = { ...form, fee: Number(form.fee) };
    setSaving(true);
    try {
      if (editingId) {
        await updateCourse(editingId, payload);
        setSuccess('Course updated successfully.');
      } else {
        await createCourse(payload);
        setSuccess('Course added successfully.');
      }
      resetForm();
      await load();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save the course'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete "${course.title}"?`)) return;
    setError('');
    setSuccess('');
    try {
      await deleteCourse(course.id);
      setSuccess('Course deleted.');
      if (editingId === course.id) resetForm();
      await load();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete the course'));
    }
  };

  const field = (name, label, props = {}) => (
    <label>
      {label}
      <input name={name} value={form[name]} onChange={handleChange} {...props} />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </label>
  );

  return (
    <section>
      <h2>Course Management</h2>
      <Message type="error">{error}</Message>
      <Message type="success">{success}</Message>

      <form className="form-card wide" onSubmit={handleSubmit} noValidate>
        <h3>{editingId ? `Edit course #${editingId}` : 'Add a new course'}</h3>
        <div className="form-grid">
          {field('title', 'Title')}
          {field('category', 'Category')}
          {field('trainer', 'Trainer')}
          {field('duration', 'Duration', { placeholder: 'e.g. 6 weeks' })}
          {field('fee', 'Fee (INR)', { type: 'number', min: '0', step: '0.01' })}
        </div>
        <label>
          Description
          <textarea name="description" rows="3" value={form.description} onChange={handleChange} />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </label>
        <div className="actions">
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Update course' : 'Add course'}
          </button>
          {editingId && (
            <button className="btn btn-outline" type="button" onClick={resetForm}>
              Cancel edit
            </button>
          )}
        </div>
      </form>

      <h3>All courses ({courses.length})</h3>
      {loading && <p className="muted">Loading...</p>}
      {!loading && courses.length === 0 && <p className="muted">No courses yet. Add the first one above.</p>}
      {courses.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Category</th>
              <th>Trainer</th>
              <th>Duration</th>
              <th>Fee</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>
                  <Link to={`/courses/${c.id}`}>{c.title}</Link>
                </td>
                <td>{c.category}</td>
                <td>{c.trainer}</td>
                <td>{c.duration}</td>
                <td>{formatFee(c.fee)}</td>
                <td className="actions">
                  <button className="btn btn-small" onClick={() => handleEdit(c)}>
                    Edit
                  </button>
                  <button className="btn btn-small btn-danger" onClick={() => handleDelete(c)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
