import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import AuthLayout from '../components/AuthLayout.jsx';
import Field from '../components/Field.jsx';
import Message from '../components/Message.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { isValid, validateRegister } from '../utils/validators.js';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const invalidProps = (name) => ({
    'aria-invalid': !!errors[name] || undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateRegister(form);
    setErrors(validation);
    setServerError('');
    if (!isValid(validation)) return;

    setLoading(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate('/');
    } catch (err) {
      setServerError(getErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" intro="Sign up as a student to browse and enrol in courses.">
      <Message type="error">{serverError}</Message>
      <form onSubmit={handleSubmit} noValidate>
        <Field id="name" label="Full name" error={errors.name}>
          <input id="name" name="name" value={form.name} onChange={handleChange} autoComplete="name" {...invalidProps('name')} />
        </Field>
        <Field id="email" label="Email" error={errors.email}>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" {...invalidProps('email')} />
        </Field>
        <Field id="password" label="Password" error={errors.password}>
          <PasswordInput id="password" name="password" value={form.password} onChange={handleChange} autoComplete="new-password" invalid={!!errors.password} />
        </Field>
        <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword}>
          <PasswordInput id="confirmPassword" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" invalid={!!errors.confirmPassword} />
        </Field>
        <button className="btn btn-block" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="auth-switch">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}
