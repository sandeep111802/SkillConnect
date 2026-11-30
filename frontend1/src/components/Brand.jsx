import { Link } from 'react-router-dom';

/** Three connected nodes: the SkillConnect mark. */
export function BrandMark({ size = 30 }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M8 22 16 8l9 12M8 22h17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="8" cy="22" r="4" fill="currentColor" />
      <circle cx="16" cy="8" r="4" fill="currentColor" />
      <circle className="brand-node" cx="25" cy="20" r="4" fill="#22D3EE" />
    </svg>
  );
}

export default function Brand({ to = '/', light = false }) {
  return (
    <Link to={to} className={`brand${light ? ' brand-light' : ''}`}>
      <BrandMark />
      <span>SkillConnect</span>
    </Link>
  );
}
