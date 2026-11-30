import { useLayoutEffect } from 'react';

/**
 * Measures the active NavLink inside `ref` and exposes its box as CSS variables,
 * so a single highlight pill can slide between links.
 */
export default function useActivePill(ref, pathname) {
  useLayoutEffect(() => {
    const nav = ref.current;
    if (!nav) return undefined;
    const update = () => {
      const active = nav.querySelector('a.active');
      if (!active) {
        nav.style.setProperty('--pill-o', '0');
        return;
      }
      nav.style.setProperty('--pill-x', `${active.offsetLeft}px`);
      nav.style.setProperty('--pill-y', `${active.offsetTop}px`);
      nav.style.setProperty('--pill-w', `${active.offsetWidth}px`);
      nav.style.setProperty('--pill-h', `${active.offsetHeight}px`);
      nav.style.setProperty('--pill-o', '1');
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [ref, pathname]);
}
