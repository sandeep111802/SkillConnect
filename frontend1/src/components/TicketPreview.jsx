import { spineStyle } from '../utils/theme.js';
import { formatFee } from './CourseCard.jsx';

/** Static ticket used for decoration on the home page. */
export default function TicketPreview({ category, title, trainer, duration, fee, enrolled }) {
  return (
    <article className="ticket" style={spineStyle(category)} aria-hidden="true">
      <div className="ticket-spine">
        <span>{category}</span>
      </div>
      <div className="ticket-body">
        <h3>{title}</h3>
        <p>Taught by {trainer}</p>
        <p>{duration}</p>
        {enrolled && <span className="badge badge-ok">Enrolled</span>}
      </div>
      <div className="ticket-stub">
        <span className="ticket-fee">{formatFee(fee)}</span>
      </div>
    </article>
  );
}
