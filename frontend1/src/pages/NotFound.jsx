import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { homeFor } from '../utils/theme.js';

export default function NotFound() {
  const { user } = useAuth();
  return (
    <div className="container">
      <div className="empty">
        <h3>We could not find that page</h3>
        <p className="muted">The link may be wrong or the page may have moved.</p>
        <Link className="btn" to={user ? homeFor(user) : '/'}>
          Go to {user ? 'your dashboard' : 'the home page'}
        </Link>
      </div>
    </div>
  );
}
