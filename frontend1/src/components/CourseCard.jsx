import { Link } from 'react-router-dom';
import { spineStyle } from '../utils/theme.js';

export const formatFee = (fee) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(fee);

/** A course shown as a ticket: coloured spine, details, perforated stub with the fee. */
export default function CourseCard({ course, enrolled }) {
  return (
    <article className="ticket" style={spineStyle(course.category)}>
      <div className="ticket-spine">
        <span>{course.category}</span>
      </div>
      <div className="ticket-body">
        <h3>
          <Link to={`/courses/${course.id}`}>{course.title}</Link>
        </h3>
        <p>Taught by {course.trainer}</p>
        <p>{course.duration}</p>
        {enrolled && <span className="badge badge-ok">Enrolled</span>}
      </div>
      <div className="ticket-stub">
        <span className="ticket-fee">{formatFee(course.fee)}</span>
        <Link className="btn btn-small" to={`/courses/${course.id}`}>
          View course
        </Link>
      </div>
    </article>
  );
}

export function CourseCardSkeleton() {
  return <div className="ticket ticket-skeleton" aria-hidden="true" />;
}
