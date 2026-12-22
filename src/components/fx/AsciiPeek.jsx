import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { asciiArt, loadImage } from '../../lib/ascii';

const WIDTH = 340;

/**
 * Hovering a name in an index floats a preview of that character beside the pointer: the
 * sheet is typed out in glyphs first, then resolves into the painting. Desktop pointers only.
 *
 * Links inside `scopeRef` opt in with data-peek="<image url>" and data-peek-ratio="<w/h>".
 */
export function AsciiPeek({ scopeRef }) {
  const box = useRef(null);
  const cv = useRef(null);

  useEffect(() => {
    const scope = scopeRef.current;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!scope || !fine || prefersReducedMotion()) return undefined;
    const el = box.current;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const cache = new Map();
    let raf = 0;
    let current = '';

    // Float above the row of names (below it if there's no room), centred on the pointer,
    // so it never covers the name you might hover next.
    let row = null;
    const spot = (e, h) => {
      const r = (row || scope).getBoundingClientRect();
      const above = r.top - h - 20;
      return {
        x: Math.max(16, Math.min(window.innerWidth - WIDTH - 16, e.clientX - WIDTH / 2)),
        y: above > 90 ? above : r.bottom + 20,
      };
    };
    const place = (e) => {
      if (!el.classList.contains('is-on')) return;
      const p = spot(e, el.offsetHeight);
      xTo(p.x);
      yTo(p.y);
    };

    const show = async (link, e) => {
      const url = link.dataset.peek;
      const ratio = Number(link.dataset.peekRatio) || 1.4;
      current = url;
      cancelAnimationFrame(raf);
      el.style.setProperty('--peek-r', ratio);
      row = link;
      const p = spot(e, WIDTH / ratio);
      if (!el.classList.contains('is-on')) gsap.set(el, p);
      else {
        xTo(p.x);
        yTo(p.y);
      }
      el.classList.add('is-on');
      if (!cache.has(url)) cache.set(url, loadImage(url));
      let img;
      try {
        img = await cache.get(url);
      } catch {
        return;
      }
      if (current !== url) return;
      const c = cv.current;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(WIDTH * dpr);
      c.height = Math.round((WIDTH / ratio) * dpr);
      const art = asciiArt(c, img, { cols: 64 });
      const t0 = performance.now();
      const frame = (now) => {
        const t = Math.max(0, (now - t0) / 1000);
        art.draw({ shown: Math.min(1.02, t / 0.35), resolved: Math.max(0, Math.min(1.02, (t - 0.35) / 0.5)), flicker: 0.06 });
        if (t < 0.9) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    const hide = () => {
      current = '';
      cancelAnimationFrame(raf);
      el.classList.remove('is-on');
    };

    const over = (e) => {
      const link = e.target.closest('[data-peek]');
      if (link && scope.contains(link) && link.dataset.peek !== current) show(link, e);
    };
    const out = (e) => {
      const link = e.target.closest('[data-peek]');
      if (link && !link.contains(e.relatedTarget)) hide();
    };
    scope.addEventListener('pointerover', over);
    scope.addEventListener('pointerout', out);
    scope.addEventListener('pointermove', place);
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      scope.removeEventListener('pointerover', over);
      scope.removeEventListener('pointerout', out);
      scope.removeEventListener('pointermove', place);
      window.removeEventListener('scroll', hide);
    };
  }, [scopeRef]);

  return (
    <div ref={box} className="ascii-peek" aria-hidden="true">
      <canvas ref={cv} />
    </div>
  );
}
