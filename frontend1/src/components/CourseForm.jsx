import { useState } from 'react';
import { Link } from 'react-router-dom';
import Field from './Field.jsx';
import Message from './Message.jsx';
import { isValid, validateCourse } from '../utils/validators.js';

export const EMPTY_COURSE = { title: '', category: '', description: '', duration: '', trainer: '', fee: '' };

/** Shared by the Add course and Edit course pages. */
export default function CourseForm({ initial = EMPTY_COURSE, submitLabel, saving, serverError, onSubmit, cancelTo }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateCourse(form);
    setErrors(validation);
    if (!isValid(validation)) return;
    onSubmit({ ...form, fee: Number(form.fee) });
  };

  const input = (name, extra = {}) => (
    <input
      id={name}
      name={name}
      value={form[name]}
      onChange={handleChange}
      aria-invalid={!!errors[name] || undefined}
      aria-describedby={errors[name] ? `${name}-error` : undefined}
      {...extra}
    />
  );

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <Message type="error">{serverError}</Message>
      <div className="form-grid form-grid-2">
        <Field id="title" label="Title" error={errors.title}>{input('title')}</Field>
        <Field id="category" label="Category" error={errors.category}>{input('category')}</Field>
        <Field id="trainer" label="Trainer" error={errors.trainer}>{input('trainer')}</Field>
        <Field id="duration" label="Duration" error={errors.duration}>
          {input('duration', { placeholder: 'e.g. 6 weeks' })}
        </Field>
        <Field id="fee" label="Fee (INR)" error={errors.fee}>
          {input('fee', { type: 'number', min: '0', step: '0.01' })}
        </Field>
      </div>
      <Field id="description" label="Description" error={errors.description}>
        <textarea id="description" name="description" rows="4" value={form.description} onChange={handleChange} />
      </Field>
      <div className="actions">
        <button className="btn" type="submit" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
        <Link className="btn btn-secondary" to={cancelTo}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
