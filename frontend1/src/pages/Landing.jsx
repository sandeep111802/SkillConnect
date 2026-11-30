import { Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import NetworkCanvas from '../components/NetworkCanvas.jsx';
import Reveal from '../components/Reveal.jsx';
import TicketPreview from '../components/TicketPreview.jsx';

const STUDENT_FEATURES = [
  'Register and log in securely',
  'Browse every course and search by name or category',
  'Open a course to see its trainer, duration and fee',
  'Enroll in one click, with duplicate enrollments blocked',
  'Track every course you joined in My Enrollments',
  'Update your name and change your password from your profile',
];

const ADMIN_FEATURES = [
  'A separate admin login with role-based access',
  'A dashboard with course, category and fee summaries',
  'Add new courses to the catalogue',
  'Edit course details at any time',
  'Delete a course after a confirmation step',
  'View and filter every course in one table',
];

function FeatureList({ items }) {
  return (
    <ul className="feature-list">
      {items.map((text, i) => (
        <li key={text} style={{ '--i': i }}>
          {text}
        </li>
      ))}
    </ul>
  );
}

export default function Landing() {
  return (
    <div className="landing">
      <section className="landing-dark">
        <NetworkCanvas />
        <header className="landing-header">
          <Brand light />
          <div className="landing-actions">
            <Link className="btn btn-ghost btn-small" to="/login">
              Log in
            </Link>
            <Link className="btn btn-small" to="/register">
              Register
            </Link>
          </div>
        </header>

        <div className="hero">
          <div className="hero-copy">
            <h1>Connect with the skills you want to learn.</h1>
            <p className="lead">
              Browse training courses, enroll in a click and keep every course you joined in one place. Administrators
              keep the catalogue up to date.
            </p>
            <div className="hero-cta">
              <Link className="btn" to="/register">
                Create a student account
              </Link>
              <Link className="btn btn-ghost" to="/login">
                Student log in
              </Link>
            </div>
            <p className="hero-admin-link">
              Administrator? <Link to="/admin/login">Admin log in</Link>
            </p>
          </div>

          <div className="hero-cards" aria-hidden="true">
            <TicketPreview category="Frontend" title="React for Beginners" trainer="Priya Nair" duration="5 weeks" fee={5499} />
            <TicketPreview category="Backend" title="Spring Boot Microservices" trainer="Rahul Verma" duration="8 weeks" fee={7999} enrolled />
            <TicketPreview category="Database" title="SQL and Database Design" trainer="Karan Mehta" duration="4 weeks" fee={3999} />
          </div>
        </div>
      </section>

      <Reveal as="section" className="features">
        <h2>Everything SkillConnect can do</h2>
        <div className="feature-cols">
          <div className="feature-card">
            <h3>For students</h3>
            <FeatureList items={STUDENT_FEATURES} />
          </div>
          <div className="feature-card feature-card-admin">
            <h3>For administrators</h3>
            <FeatureList items={ADMIN_FEATURES} />
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="steps" aria-label="How it works">
        <div>
          <span className="step-no">1</span>
          <h3>Create your account</h3>
          <p>Register as a student with your name, email and a password.</p>
        </div>
        <div>
          <span className="step-no">2</span>
          <h3>Find a course</h3>
          <p>Search by name or category and open a course to see the details.</p>
        </div>
        <div>
          <span className="step-no">3</span>
          <h3>Enroll and track it</h3>
          <p>Enroll once, then find every course under My Enrollments.</p>
        </div>
      </Reveal>

      <Reveal as="section" className="cta-band">
        <h2>Ready to pick your first course?</h2>
        <div className="hero-cta">
          <Link className="btn btn-light" to="/register">
            Create a student account
          </Link>
          <Link className="btn btn-ghost" to="/login">
            Log in
          </Link>
        </div>
      </Reveal>

      <footer className="landing-footer">SkillConnect, a course enrollment project.</footer>
    </div>
  );
}
