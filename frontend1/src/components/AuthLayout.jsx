import Brand from './Brand.jsx';
import NetworkCanvas from './NetworkCanvas.jsx';
import { spineStyle } from '../utils/theme.js';

/** Split screen used by Login and Register. */
export default function AuthLayout({ title, intro, children, admin = false }) {
  return (
    <div className={`auth${admin ? ' auth-admin' : ''}`}>
      <aside className="auth-hero">
        <NetworkCanvas color={admin ? '253,164,175' : '165,180,252'} />
        <Brand light />
        <div className="auth-hero-copy">
          {admin ? (
            <>
              <h1>Keep the course catalogue up to date.</h1>
              <p>Add new courses, update details and remove courses that are no longer offered.</p>
            </>
          ) : (
            <>
              <h1>Pick a course. Get your pass.</h1>
              <p>Browse training courses, enrol in one click, and keep every enrollment in one place.</p>
            </>
          )}
        </div>
        {!admin && (
        <div className="auth-ticket" aria-hidden="true">
          <article className="ticket" style={spineStyle('Backend')}>
            <div className="ticket-spine">
              <span>Backend</span>
            </div>
            <div className="ticket-body">
              <h3>Spring Boot Microservices</h3>
              <p>Taught by Rahul Verma</p>
              <p>8 weeks</p>
              <span className="badge badge-ok">Enrolled</span>
            </div>
            <div className="ticket-stub">
              <span className="ticket-fee">₹7,999</span>
            </div>
          </article>
        </div>
        )}
      </aside>
      <section className="auth-panel">
        <div className="auth-form">
          <h2>{title}</h2>
          <p className="muted">{intro}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
