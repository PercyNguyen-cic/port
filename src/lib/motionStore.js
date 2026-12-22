// A plain mutable object shared by Lenis, the pointer listener and the WebGL scene.
// It is read every frame, so it deliberately lives outside React state (no re-renders).
export const motion = {
  scroll: 0, // px, Lenis' animated scroll position
  velocity: 0, // px per frame from Lenis, signed
  progress: 0, // 0..1 through the page
  mouse: { x: 0.5, y: 0.5 }, // 0..1, y up (GL convention)
  reduced: false,
  splash: null, // { x, y (0..1, y up), t (ms) } when water is dropped on a piece; the background ripples
  booting: false, // true while the first-visit loading screen is up
};

/* ---------- First-visit loading screen ----------
   Shown once per browser session, never under reduced motion. Intro animations wait for it. */
const KEY = 'pn-booted';
function firstVisit() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (/[?&]noloader\b/.test(window.location.search)) return false;
  try {
    return !window.sessionStorage.getItem(KEY);
  } catch {
    return true;
  }
}
motion.booting = firstVisit();

const waiting = new Set();
/** Run `fn` once the loading screen has handed over (immediately if there is none). Returns a canceller. */
export function whenReady(fn) {
  if (!motion.booting) {
    fn();
    return () => {};
  }
  waiting.add(fn);
  return () => waiting.delete(fn);
}
export function markReady() {
  if (!motion.booting) return;
  motion.booting = false;
  try {
    window.sessionStorage.setItem(KEY, '1');
  } catch {
    /* private mode: the loader simply shows again next time */
  }
  waiting.forEach((fn) => fn());
  waiting.clear();
}
