import { useEffect, useMemo, useState } from 'react';
import { fetchCourses, fetchMyEnrollments, getErrorMessage } from '../api/client.js';
import CourseCard, { CourseCardSkeleton } from '../components/CourseCard.jsx';
import Message from '../components/Message.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { categoryTheme } from '../utils/theme.js';

export default function CourseList() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [category, setCategory] = useState('All');
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load courses; re-run (debounced) whenever the search text changes
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await fetchCourses(search.trim());
        if (cancelled) return;
        setCourses(data);
        setError('');
        if (!search.trim()) setAllCategories([...new Set(data.map((c) => c.category))].sort());
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load courses'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  // Which courses is this student already enrolled in?
  useEffect(() => {
    if (user?.role !== 'STUDENT') return;
    fetchMyEnrollments(user.id)
      .then((list) => setEnrolledIds(new Set(list.map((e) => e.courseId))))
      .catch(() => {});
  }, [user]);

  const visible = useMemo(
    () => (category === 'All' ? courses : courses.filter((c) => c.category === category)),
    [courses, category]
  );

  return (
    <section>
      <header className="page-head">
        <div>
          <h1>Find your next course</h1>
          <p className="muted">
            {loading && !courses.length ? 'Loading courses...' : `${visible.length} ${visible.length === 1 ? 'course' : 'courses'} to choose from`}
          </p>
        </div>
        <div className="search-box">
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="m13 13 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            placeholder="Search by course name or category"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search courses"
          />
        </div>
      </header>

      {allCategories.length > 1 && (
        <div className="chips" role="group" aria-label="Filter by category">
          {['All', ...allCategories].map((name) => (
            <button
              key={name}
              type="button"
              className={`chip${category === name ? ' chip-active' : ''}`}
              onClick={() => setCategory(name)}
              aria-pressed={category === name}
            >
              {name !== 'All' && <i style={{ background: categoryTheme(name).bg }} />}
              {name}
            </button>
          ))}
        </div>
      )}

      <Message type="error">{error}</Message>

      {loading && courses.length === 0 ? (
        <div className="grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <CourseCardSkeleton key={n} />
          ))}
        </div>
      ) : (
        <>
          {!error && visible.length === 0 && (
            <div className="empty">
              <h3>No courses found</h3>
              <p className="muted">
                {search ? `Nothing matches "${search}". Try a different name or category.` : 'There are no courses in this category yet.'}
              </p>
              <button className="btn btn-secondary" onClick={() => { setSearch(''); setCategory('All'); }}>
                Clear filters
              </button>
            </div>
          )}
          <div className="grid">
            {visible.map((c) => (
              <CourseCard key={c.id} course={c} enrolled={enrolledIds.has(c.id)} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
