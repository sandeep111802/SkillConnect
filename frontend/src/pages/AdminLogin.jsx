import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import AuthLayout from '../components/AuthLayout.jsx';
import Field from '../components/Field.jsx';
import Message from '../components/Message.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { isValid, validateLogin } from '../utils/validators.js';

export default function AdminLogin() {
  const { user, adminLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateLogin(form);
    setErrors(validation);
    setServerError('');
    if (!isValid(validation)) return;

    setLoading(true);
    try {
      await adminLogin({ email: form.email.trim(), password: form.password });
      navigate('/admin/courses');
    } catch (err) {
      setServerError(getErrorMessage(err, 'Admin login failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout admin title="Admin log in" intro="Use your administrator account to manage courses.">
      <Message type="error">{serverError}</Message>
      <form onSubmit={handleSubmit} noValidate>
        <Field id="email" label="Admin email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            autoComplete="username"
            aria-invalid={!!errors.email || undefined}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
        </Field>
        <Field id="password" label="Password" error={errors.password}>
          <PasswordInput
            id="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            invalid={!!errors.password}
          />
        </Field>
        <button className="btn btn-block" type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in as admin'}
        </button>
      </form>
      <p className="auth-switch">
        Not an administrator? <Link to="/login">Go to student login</Link>
      </p>
    </AuthLayout>
  );
}
