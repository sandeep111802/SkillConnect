import { Link } from 'react-router-dom';

export const formatFee = (fee) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(fee);

export default function CourseCard({ course, enrolled }) {
  return (
    <article className="card">
      <span className="tag">{course.category}</span>
      {enrolled && <span className="tag tag-green">Enrolled</span>}
      <h3>{course.title}</h3>
      <p className="muted">
        {course.trainer} &middot; {course.duration}
      </p>
      <div className="card-footer">
        <strong>{formatFee(course.fee)}</strong>
        <Link className="btn btn-small" to={`/courses/${course.id}`}>
          View details
        </Link>
      </div>
    </article>
  );
}
