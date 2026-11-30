// Every category gets a fixed spine colour so a course always looks the same.
// Order: indigo, rose, teal, violet, amber, pink.
const SPINES = [
  { bg: '#4F46E5', fg: '#FFFFFF' }, // indigo
  { bg: '#E11D48', fg: '#FFFFFF' }, // rose
  { bg: '#0D9488', fg: '#FFFFFF' }, // teal
  { bg: '#7C3AED', fg: '#FFFFFF' }, // violet
  { bg: '#D97706', fg: '#1B1300' }, // amber
  { bg: '#DB2777', fg: '#FFFFFF' }, // pink
];

// Common categories keep a fixed, distinct colour; anything else is picked by hashing the name.
const KNOWN = { programming: 0, backend: 2, frontend: 4, database: 1, tools: 5, devops: 3 };

export function categoryTheme(name = '') {
  const key = String(name).trim().toLowerCase();
  if (key in KNOWN) return SPINES[KNOWN[key]];
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return SPINES[hash % SPINES.length];
}

export const spineStyle = (name) => {
  const t = categoryTheme(name);
  return { '--spine': t.bg, '--spine-fg': t.fg };
};

export const roleLabel = (role) => (role === 'ADMIN' ? 'Admin' : 'Student');

export const initialOf = (name = '') => (name.trim()[0] || '?').toUpperCase();

export const formatDate = (iso) => {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Where each role lands after logging in. */
export const homeFor = (user) => (user?.role === 'ADMIN' ? '/admin' : '/dashboard');
