import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/gsap';
import { asciiArt, loadImage } from '../../lib/ascii';
import { bloom } from '../../lib/bloom';
import { markReady, motion, whenReady } from '../../lib/motionStore';
import { useLenis } from '../../providers/SmoothScroll';

const LAMP = '#070608';
const MIN_S = 1.7; // never flash: the count takes at least this long
const MAX_S = 9; // never trap anyone: hand over by then whatever is still loading

/**
 * First visit only. Kaida is typed out in glyphs while the site loads (fonts, the WebGL ink,
 * the first images); the glyphs then resolve into the painting, and the whole screen drains
 * away like the page transitions, handing over to the hero's own intro.
 */
export function Loader() {
  const [on, setOn] = useState(motion.booting);
  const lenis = useLenis();
  const root = useRef(null);
  const artCv = useRef(null);
  const washCv = useRef(null);
  const count = useRef(null);

  // Hold the page still underneath; let go as soon as the screen starts to drain.
  useEffect(() => {
    if (!motion.booting) return undefined;
    const html = document.documentElement;
    html.classList.add('is-booting');
    lenis?.stop();
    const release = () => {
      html.classList.remove('is-booting');
      lenis?.start();
    };
    const cancel = whenReady(release);
    return () => {
      cancel();
      if (!motion.booting) release();
    };
  }, [lenis]);

  useEffect(() => {
    if (!on) return undefined;
    let alive = true;
    let raf = 0;
    let stopWash = () => {};

    // What "loaded" means, weighted by how long each part usually takes.
    let target = 0;
    const task = (weight, promise) =>
      Promise.resolve(promise)
        .catch(() => {})
        .then(() => {
          target += weight;
        });
    const pageLoaded = new Promise((res) => {
      if (document.readyState === 'complete') res();
      else window.addEventListener('load', res, { once: true });
    });
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    // Portrait screens get a near-square crop on the middle figure's face instead of a thin strip.
    const tall = window.innerWidth < window.innerHeight;
    const CROP = tall ? { x: 0.2, w: 0.42 } : { x: 0, w: 1 };
    if (tall) root.current.classList.add('is-tall');
    const box = artCv.current.getBoundingClientRect();
    const wide = (box.width * dpr) / CROP.w > 1300;
    const imgP = loadImage(wide ? '/media/kaida/still-2350.webp' : '/media/kaida/still-1200.webp');
    task(0.15, document.fonts?.ready);
    task(0.25, imgP);
    task(0.4, import('../../webgl/InkBackground'));
    task(0.2, pageLoaded);

    let art = null;
    imgP
      .then((img) => {
        if (!alive) return;
        const cv = artCv.current;
        cv.width = Math.round(box.width * dpr);
        cv.height = Math.round(box.height * dpr);
        let src = img;
        if (tall) {
          src = document.createElement('canvas');
          src.width = Math.round(img.naturalWidth * CROP.w);
          src.height = img.naturalHeight;
          src.getContext('2d').drawImage(img, img.naturalWidth * CROP.x, 0, src.width, src.height, 0, 0, src.width, src.height);
        }
        art = asciiArt(cv, src, { cols: Math.round(box.width / (box.width > 700 ? 8 : 5.2)) });
      })
      .catch(() => {});

    const start = performance.now();
    let last = start;
    let p = 0;
    let phase = 'load';
    let resolved = 0;
    let lastDraw = 0;
    const setCount = (v) => {
      if (count.current) count.current.textContent = String(Math.round(v * 100)).padStart(3, '0');
    };

    const exit = () => {
      phase = 'exit';
      gsap.to(root.current.querySelectorAll('.loader-brand, .loader-foot'), { opacity: 0, duration: 0.35, ease: 'power2.out' });
      // The screen as it is now (lamp black plus the painting) becomes the layer that drains.
      const W = Math.round(window.innerWidth * 0.75);
      const H = Math.round(window.innerHeight * 0.75);
      const cover = document.createElement('canvas');
      cover.width = W;
      cover.height = H;
      const c = cover.getContext('2d');
      c.fillStyle = LAMP;
      c.fillRect(0, 0, W, H);
      const r = artCv.current.getBoundingClientRect();
      if (art) c.drawImage(artCv.current, r.left * 0.75, r.top * 0.75, r.width * 0.75, r.height * 0.75);
      const wash = washCv.current;
      wash.width = W;
      wash.height = H;
      wash.getContext('2d').drawImage(cover, 0, 0);
      root.current.classList.add('is-washing');
      setTimeout(markReady, 280);
      stopWash = bloom(wash, {
        cover,
        x: W / 2,
        y: (r.top + r.height / 2) * 0.75,
        duration: 1.4,
        rim: [150, 22, 28],
        rimStrength: 0.85,
        soak: 0.3,
        ringWidth: 0.012,
        onDone: () => alive && setOn(false),
      });
    };

    const frame = (now) => {
      // Capped generously: a slow device should finish on time, not in slow motion.
      const dt = Math.max(0, Math.min(0.25, (now - last) / 1000));
      last = now;
      const elapsed = Math.max(0, (now - start) / 1000);
      if (elapsed > MAX_S) target = 1;
      if (phase === 'load') {
        // Chase the real progress, but no faster than the minimum duration allows.
        p = Math.max(0, Math.min(Math.min(1, target), p + dt / 1.1, elapsed / MIN_S));
        setCount(p);
        if (p >= 0.999 && (art || elapsed > MAX_S)) {
          phase = art ? 'resolve' : 'hold';
          resolved = 0;
        }
      } else if (phase === 'resolve') {
        resolved = Math.min(1.02, resolved + dt / 0.8);
        if (resolved >= 1.02) {
          phase = 'hold';
          setTimeout(() => alive && exit(), 250);
        }
      } else if (phase === 'hold' && !art) {
        phase = 'wait';
        setTimeout(() => alive && exit(), 200);
      }
      // Glyphs redraw at about 30 fps: plenty for type, and half the work.
      if (art && phase !== 'exit' && now - lastDraw > 30) {
        lastDraw = now;
        const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
        art.draw({ shown: Math.min(1.02, p * 1.08), resolved: ease(Math.min(1, resolved)) * 1.02, flicker: phase === 'load' ? 0.05 : 0.02 });
      }
      if (phase !== 'exit') raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      stopWash();
    };
  }, [on]);

  if (!on) return null;
  return (
    <div ref={root} className="loader" role="status">
      <span className="sr-only">Loading Percy Nguyen&rsquo;s portfolio</span>
      <p className="loader-brand" aria-hidden="true">
        Percy Nguyen
      </p>
      <canvas ref={artCv} className="loader-art" aria-hidden="true" />
      <div className="loader-foot" aria-hidden="true">
        <p className="loader-line">Illustration, splash art and character design</p>
        <p className="loader-count">
          <span ref={count}>000</span>
        </p>
      </div>
      <canvas ref={washCv} className="loader-wash" aria-hidden="true" />
    </div>
  );
}
