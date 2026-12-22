import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { bloom } from '../../lib/bloom';
import { motion } from '../../lib/motionStore';

const PAPER = [236, 231, 221];

/** Static sheet of paper: base tone, tooth, fibres and a soft edge shadow. */
function paintPaper(cv) {
  const ctx = cv.getContext('2d');
  const { width: W, height: H } = cv;
  ctx.fillStyle = `rgb(${PAPER.join(',')})`;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < (W * H) / 700; i += 1) {
    const a = Math.random() * 0.06;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(95,82,70,${a})` : `rgba(255,255,255,${a * 1.5})`;
    ctx.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 1 + Math.random() * 1.5);
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < (W * H) / 9000; i += 1) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 6 + Math.random() * 22;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = `rgba(120,105,90,${0.03 + Math.random() * 0.05})`;
    ctx.lineWidth = 0.6 + Math.random() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(ang + 0.6) * len * 0.5, y + Math.sin(ang + 0.6) * len * 0.5, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.hypot(W, H) / 2);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(70,58,46,0.1)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/**
 * A sheet of paper over an artwork. Clicking drops water where you clicked. For every spot on
 * the sheet we precompute when the water reaches it (distance, bent by layered noise, plus a few
 * splash droplets that start their own blooms), which gives a branching, feathered front. The
 * paper goes translucent as it wets, a dark tide line rides the edge, then it clears to the art.
 * Keyboard: Enter or Space drops from the centre. Reduced motion: the paper simply fades.
 */
export function InkReveal({ onRevealed }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const paper = useRef(null);
  const [state, setState] = useState('idle'); // idle | spreading

  // Paint the paper, and repaint on resize while untouched.
  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    const paint = () => {
      if (state !== 'idle') return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = el.getBoundingClientRect();
      cv.width = Math.max(2, Math.round(width * dpr));
      cv.height = Math.max(2, Math.round(height * dpr));
      const p = document.createElement('canvas');
      p.width = cv.width;
      p.height = cv.height;
      paintPaper(p);
      paper.current = p;
      cv.getContext('2d').drawImage(p, 0, 0);
    };
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(el);
    return () => ro.disconnect();
  }, [state]);

  // Damp spot that follows the cursor before the drop: shows the paper is touchable.
  const onMove = (e) => {
    if (state !== 'idle') return;
    const r = wrap.current.getBoundingClientRect();
    wrap.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    wrap.current.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  const drop = (clientX, clientY) => {
    if (state !== 'idle') return;
    setState('spreading');
    const el = wrap.current;
    const rect = el.getBoundingClientRect();
    motion.splash = { x: clientX / window.innerWidth, y: 1 - clientY / window.innerHeight, t: performance.now() };

    if (prefersReducedMotion()) {
      gsap.to(el, { opacity: 0, duration: 0.35, onComplete: onRevealed });
      return;
    }

    const cv = canvas.current;
    const dpr = cv.width / rect.width;
    bloom(cv, { cover: paper.current, x: (clientX - rect.left) * dpr, y: (clientY - rect.top) * dpr, duration: 2.8, soak: 0.6, onDone: onRevealed });
  };

  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const r = wrap.current.getBoundingClientRect();
      drop(r.left + r.width / 2, r.top + r.height / 2);
    }
  };

  return (
    <div
      ref={wrap}
      className={`ink-veil is-${state}`}
      role="button"
      tabIndex={0}
      aria-label="Reveal this artwork"
      onPointerMove={onMove}
      onClick={(e) => {
        e.stopPropagation();
        drop(e.clientX, e.clientY);
      }}
      onKeyDown={onKey}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <span className="ink-veil-damp" aria-hidden="true" />
      <span className="ink-veil-hint" aria-hidden="true">
        <span className="ink-veil-drop" />
        Click anywhere to drop water
      </span>
    </div>
  );
}
