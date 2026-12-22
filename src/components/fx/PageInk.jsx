import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { bloom, makeNoise } from '../../lib/bloom';
import { prefersReducedMotion } from '../../lib/gsap';

/** A full screen of wet ink: near-black with deep red clouding, painted once per transition. */
function paintInk(cv) {
  const ctx = cv.getContext('2d');
  const { width: W, height: H } = cv;
  ctx.fillStyle = '#0a0809';
  ctx.fillRect(0, 0, W, H);
  // Red clouding from coarse noise, drawn small and scaled up so it stays soft.
  const s = document.createElement('canvas');
  s.width = 96;
  s.height = Math.max(24, Math.round((96 * H) / W));
  const sctx = s.getContext('2d');
  const img = sctx.createImageData(s.width, s.height);
  const fbm = makeNoise(Math.random() * 1000);
  for (let y = 0; y < s.height; y += 1) {
    for (let x = 0; x < s.width; x += 1) {
      const n = fbm(x * 0.06, y * 0.06, 4);
      const a = Math.max(0, (n - 0.48) * 3.2);
      const i = (y * s.width + x) * 4;
      img.data[i] = 120;
      img.data[i + 1] = 14;
      img.data[i + 2] = 20;
      img.data[i + 3] = Math.min(255, a * 180);
    }
  }
  sctx.putImageData(img, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(s, 0, 0, W, H);
}

/**
 * Page transition: the new page arrives flooded with ink, which drains away from where the
 * visitor clicked, with a red tide line on its edge. Skipped on first load and for reduced motion.
 */
export function PageInk() {
  const { pathname } = useLocation();
  const cv = useRef(null);
  const first = useRef(true);
  const lastClick = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const onDown = (e) => {
      lastClick.current = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight };
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onDown);
  }, []);

  // Layout effect: the ink is painted before the new page is ever shown.
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    if (prefersReducedMotion()) return undefined;
    const c = cv.current;
    c.width = Math.round(window.innerWidth * 0.75);
    c.height = Math.round(window.innerHeight * 0.75);
    const ink = document.createElement('canvas');
    ink.width = c.width;
    ink.height = c.height;
    paintInk(ink);
    c.getContext('2d').drawImage(ink, 0, 0);
    c.classList.add('is-on');
    const stop = bloom(c, {
      cover: ink,
      x: lastClick.current.x * c.width,
      y: lastClick.current.y * c.height,
      duration: 1.15,
      rim: [150, 22, 28],
      rimStrength: 0.9,
      soak: 0.25,
      ringWidth: 0.014,
      onDone: () => c.classList.remove('is-on'),
    });
    return () => {
      stop();
      c.classList.remove('is-on');
    };
  }, [pathname]);

  return <canvas ref={cv} className="page-ink" aria-hidden="true" />;
}
