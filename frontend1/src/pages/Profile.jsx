import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { changePassword, getErrorMessage, getMe, updateMe } from '../api/client.js';
import Field from '../components/Field.jsx';
import Message from '../components/Message.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { categoryTheme, initialOf, roleLabel } from '../utils/theme.js';
import { isValid, validateName, validatePasswordChange } from '../utils/validators.js';

const EMPTY_PASSWORDS = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const theme = categoryTheme(user.role === 'ADMIN' ? 'Frontend' : 'Programming');

  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState('');

  const [name, setName] = useState('');
  const [nameErrors, setNameErrors] = useState({});
  const [nameMessage, setNameMessage] = useState({ type: 'success', text: '' });
  const [savingName, setSavingName] = useState(false);

  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
  const [pwErrors, setPwErrors] = useState({});
  const [pwMessage, setPwMessage] = useState({ type: 'success', text: '' });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    getMe()
      .then((data) => {
        setProfile(data);
        setName(data.name);
      })
      .catch((err) => setLoadError(getErrorMessage(err, 'Could not load your profile')));
  }, []);

  const handleLogout = () => {
    const wasAdmin = user.role === 'ADMIN';
    logout();
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  const handleNameSubmit = async (e) => {
    e.preventDefault();
    const validation = validateName({ name });
    setNameErrors(validation);
    setNameMessage({ type: 'success', text: '' });
    if (!isValid(validation)) return;
    setSavingName(true);
    try {
      const updated = await updateMe({ name: name.trim() });
      setProfile(updated);
      setName(updated.name);
      updateUser({ name: updated.name });
      setNameMessage({ type: 'success', text: 'Name updated.' });
    } catch (err) {
      setNameMessage({ type: 'error', text: getErrorMessage(err, 'Could not update your name') });
    } finally {
      setSavingName(false);
    }
  };

  const handlePasswordChange = (e) => setPasswords({ ...passwords, [e.target.name]: e.target.value });

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const validation = validatePasswordChange(passwords);
    setPwErrors(validation);
    setPwMessage({ type: 'success', text: '' });
    if (!isValid(validation)) return;
    setSavingPw(true);
    try {
      await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords(EMPTY_PASSWORDS);
      setPwMessage({ type: 'success', text: 'Password changed. Use the new one next time you log in.' });
    } catch (err) {
      setPwMessage({ type: 'error', text: getErrorMessage(err, 'Could not change your password') });
    } finally {
      setSavingPw(false);
    }
  };

  const shown = profile ?? user;

  return (
    <section>
      <header className="page-head">
        <div>
          <h1>Your profile</h1>
          <p className="muted">Your account details, name and password.</p>
        </div>
        <button className="btn btn-secondary" onClick={handleLogout}>
          Log out
        </button>
      </header>

      <Message type="error">{loadError}</Message>

      <article className="idcard" style={{ '--spine': theme.bg }}>
        <span className="avatar avatar-lg" aria-hidden="true">
          {initialOf(shown.name)}
        </span>
        <div className="idcard-details">
          <h2>{shown.name}</h2>
          <p className="muted">{shown.email}</p>
          <dl className="facts">
            <div>
              <dt>Role</dt>
              <dd>{roleLabel(shown.role)}</dd>
            </div>
            <div>
              <dt>User ID</dt>
              <dd>{shown.id}</dd>
            </div>
          </dl>
        </div>
      </article>

      <div className="profile-grid">
        <form className="panel" onSubmit={handleNameSubmit} noValidate>
          <h2>Change your name</h2>
          <Message type={nameMessage.type}>{nameMessage.text}</Message>
          <Field id="name" label="Full name" error={nameErrors.name}>
            <input
              id="name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              aria-invalid={!!nameErrors.name || undefined}
              aria-describedby={nameErrors.name ? 'name-error' : undefined}
            />
          </Field>
          <div className="actions">
            <button className="btn" type="submit" disabled={savingName || !profile}>
              {savingName ? 'Saving...' : 'Save name'}
            </button>
          </div>
        </form>

        <form className="panel" onSubmit={handlePasswordSubmit} noValidate>
          <h2>Change your password</h2>
          <Message type={pwMessage.type}>{pwMessage.text}</Message>
          <Field id="currentPassword" label="Current password" error={pwErrors.currentPassword}>
            <PasswordInput id="currentPassword" name="currentPassword" value={passwords.currentPassword} onChange={handlePasswordChange} autoComplete="current-password" invalid={!!pwErrors.currentPassword} />
          </Field>
          <Field id="newPassword" label="New password" error={pwErrors.newPassword}>
            <PasswordInput id="newPassword" name="newPassword" value={passwords.newPassword} onChange={handlePasswordChange} autoComplete="new-password" invalid={!!pwErrors.newPassword} />
          </Field>
          <Field id="confirmPassword" label="Confirm new password" error={pwErrors.confirmPassword}>
            <PasswordInput id="confirmPassword" name="confirmPassword" value={passwords.confirmPassword} onChange={handlePasswordChange} autoComplete="new-password" invalid={!!pwErrors.confirmPassword} />
          </Field>
          <div className="actions">
            <button className="btn" type="submit" disabled={savingPw}>
              {savingPw ? 'Saving...' : 'Change password'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
