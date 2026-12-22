import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

const SIZE = 210; // lens diameter, px
const ZOOM = 2.4; // magnification relative to the image as displayed

/**
 * Desktop cursor that only appears where it helps:
 *  - over an artwork it becomes a loupe showing that spot magnified from the
 *    high-resolution file, so the linework can be read without opening anything;
 *  - over a paper-covered piece it becomes a drop of water, ready to fall.
 */
export function Loupe() {
  const lens = useRef(null);
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion()
  );

  useEffect(() => {
    if (!enabled) return undefined;
    const el = lens.current;
    const glass = el.querySelector('.loupe-lens');
    const root = document.documentElement;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' });
    let mode = '';
    let currentImg = null;

    const setMode = (next) => {
      if (next === mode) return;
      mode = next;
      el.dataset.mode = next;
      root.classList.toggle('loupe-on', next === 'zoom');
      root.classList.toggle('drop-on', next === 'drop');
    };

    const onMove = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const target = e.target.closest?.('.ink-veil:not(.is-spreading), .art-open:not([inert])');
      if (!target || document.documentElement.classList.contains('lb-open')) {
        setMode('');
        currentImg = null;
        return;
      }
      if (target.classList.contains('ink-veil')) {
        setMode('drop');
        return;
      }
      const img = target.querySelector('img');
      const r = img.getBoundingClientRect();
      if (img !== currentImg) {
        currentImg = img;
        glass.style.backgroundImage = `url("${img.dataset.zoom}"), url("${img.currentSrc || img.src}")`;
      }
      const bw = r.width * ZOOM;
      const bh = r.height * ZOOM;
      const fx = (e.clientX - r.left) / r.width;
      const fy = (e.clientY - r.top) / r.height;
      glass.style.backgroundSize = `${bw}px ${bh}px, ${bw}px ${bh}px`;
      const pos = `${SIZE / 2 - fx * bw}px ${SIZE / 2 - fy * bh}px`;
      glass.style.backgroundPosition = `${pos}, ${pos}`;
      setMode('zoom');
    };
    const onLeave = () => setMode('');
    const onDown = () => el.classList.add('is-down');
    const onUp = () => el.classList.remove('is-down');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('scroll', onLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('scroll', onLeave);
      root.classList.remove('loupe-on', 'drop-on');
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={lens} className="loupe" aria-hidden="true" style={{ '--size': `${SIZE}px` }}>
      <span className="loupe-lens" />
      <span className="loupe-label" />
    </div>
  );
}
