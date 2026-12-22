import { gsap } from './gsap';

/* Value noise + fbm, deterministic per seed. */
export function makeNoise(seed) {
  const hash = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const noise = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  return (x, y, oct = 4) => {
    let v = 0;
    let amp = 0.5;
    let f = 1;
    for (let i = 0; i < oct; i += 1) {
      v += amp * noise(x * f, y * f);
      f *= 2.03;
      amp *= 0.5;
    }
    return v;
  };
}

/**
 * Wet bloom. For every spot on a coarse grid we work out when the liquid reaches it: distance
 * from the drop, bent by big noise lobes, feathered by fine noise, with a few splash droplets
 * that start their own blooms. Each frame then clears the covering layer where the liquid has
 * passed, leaves a translucent soaked band at the front, and paints a tide line on the edge.
 *
 * bloom(canvas, { cover, x, y, duration, rim, onDone })
 *   cover: a canvas drawn as the covering layer (paper, ink...)
 *   x, y:  drop point in canvas pixels
 *   rim:   [r, g, b] of the tide line
 */
export function bloom(cv, { cover, x, y, duration = 2.8, rim = [104, 84, 66], rimStrength = 0.5, soak = 0.42, ringWidth = 0.008, onDone }) {
  const ctx = cv.getContext('2d');
  const W = cv.width;
  const H = cv.height;
  const gw = Math.min(520, Math.max(80, Math.round(W / 3)));
  const gh = Math.max(40, Math.round((gw * H) / W));
  const cx = (x / W) * gw;
  const cy = (y / H) * gh;
  const fbm = makeNoise(Math.random() * 1000);
  const fine = makeNoise(Math.random() * 1000);
  const R = Math.max(Math.hypot(cx, cy), Math.hypot(gw - cx, cy), Math.hypot(cx, gh - cy), Math.hypot(gw - cx, gh - cy));

  const splashes = Array.from({ length: 3 + Math.floor(Math.random() * 4) }, () => {
    const a = Math.random() * Math.PI * 2;
    const d = R * (0.12 + Math.random() * 0.3);
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, t0: 0.08 + Math.random() * 0.25, s: 1.6 + Math.random() * 1.2 };
  });

  const T = new Float32Array(gw * gh);
  const scale = 6 / gw;
  let tMax = 0;
  for (let j = 0; j < gh; j += 1) {
    for (let i = 0; i < gw; i += 1) {
      const dist = Math.hypot(i - cx, j - cy) / R;
      let t = dist * (0.62 + 0.75 * fbm(i * scale, j * scale, 4)) + 0.07 * (fine(i * scale * 7, j * scale * 7, 3) - 0.5);
      for (const s of splashes) t = Math.min(t, s.t0 + (Math.hypot(i - s.x, j - s.y) / R) * s.s);
      T[j * gw + i] = t;
      if (t > tMax) tMax = t;
    }
  }
  for (let k = 0; k < T.length; k += 1) T[k] /= tMax;

  const mask = document.createElement('canvas');
  mask.width = gw;
  mask.height = gh;
  const mctx = mask.getContext('2d');
  const mImg = mctx.createImageData(gw, gh);
  const wet = document.createElement('canvas');
  wet.width = gw;
  wet.height = gh;
  const wctx = wet.getContext('2d');
  const wImg = wctx.createImageData(gw, gh);

  const BAND = 0.045;
  const ease = gsap.parseEase('power2.out');
  const start = performance.now();
  let raf = 0;

  const frame = () => {
    const u = Math.min(1, (performance.now() - start) / (duration * 1000));
    const t = ease(u) * (1 + BAND * 2);
    const m = mImg.data;
    const w = wImg.data;
    for (let k = 0, p = 0; k < T.length; k += 1, p += 4) {
      const e = T[k] - t;
      let a;
      if (e > BAND) a = 255;
      else if (e > 0) a = 255 * (soak + (1 - soak) * (e / BAND));
      else a = Math.max(0, 255 * (soak + e * 16));
      m[p + 3] = a;
      const ring = Math.exp(-(((e - 0.003) / ringWidth) ** 2));
      const halo = e > 0 && e < BAND * 1.5 ? 0.12 * (1 - e / (BAND * 1.5)) : 0;
      w[p] = rim[0];
      w[p + 1] = rim[1];
      w[p + 2] = rim[2];
      w[p + 3] = 255 * Math.min(0.8, ring * rimStrength + halo * 0.35);
    }
    mctx.putImageData(mImg, 0, 0);
    wctx.putImageData(wImg, 0, 0);

    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(cover, 0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask, 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.drawImage(wet, 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';

    if (u < 1) raf = requestAnimationFrame(frame);
    else {
      ctx.clearRect(0, 0, W, H);
      onDone?.();
    }
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
