/*
  A painting set in type. The image is sampled on a grid; each cell gets a glyph by brightness
  (red cells stay red), and cells can "resolve" one by one into the painting itself.

  const art = asciiArt(canvas, image, { cols });
  art.draw({ shown, resolved, flicker });   // shown / resolved: 0..1, flicker: share of glyphs that jitter
*/

const RAMP = ' .\u00b7:;-~=+*#%@';
const PAPER = [235, 230, 220];
const RED = [205, 38, 44];

export function asciiArt(cv, img, { cols = 120, cellAspect = 1.9, seed = Math.random() } = {}) {
  const ctx = cv.getContext('2d');
  const W = cv.width;
  const H = cv.height;
  const cw = W / cols;
  const rows = Math.max(1, Math.round(H / (cw * cellAspect)));
  const ch = H / rows;
  const yOff = 0;

  // Sample the painting once.
  const s = document.createElement('canvas');
  s.width = cols;
  s.height = rows;
  const sctx = s.getContext('2d', { willReadFrequently: true });
  sctx.drawImage(img, 0, 0, cols, rows);
  const px = sctx.getImageData(0, 0, cols, rows).data;

  const n = cols * rows;
  const level = new Uint8Array(n);
  const red = new Uint8Array(n);
  const alpha = new Float32Array(n);
  const order = new Float32Array(n); // when the cell appears / resolves, 0..1
  const rand = mulberry(seed);
  const cx = cols / 2;
  const cy = rows / 2;
  const R = Math.hypot(cx, cy * cellAspect);
  for (let i = 0; i < n; i += 1) {
    const r = px[i * 4];
    const g = px[i * 4 + 1];
    const b = px[i * 4 + 2];
    const a = px[i * 4 + 3] / 255;
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    // Lift the darks a little so black hair still reads as texture, not a hole.
    const v = a < 0.25 ? 0 : Math.min(1, 0.06 + Math.pow(lum, 0.9) * 1.25);
    level[i] = Math.round(v * (RAMP.length - 1));
    red[i] = r > 90 && r > g * 1.7 && r > b * 1.5 ? 1 : 0;
    alpha[i] = a;
    const x = i % cols;
    const y = (i / cols) | 0;
    order[i] = Math.min(1, (Math.hypot(x - cx, (y - cy) * cellAspect) / R) * 0.78 + rand() * 0.22);
  }

  // The painting, and a cell mask for the resolved part (scaled up without smoothing).
  const paint = document.createElement('canvas');
  paint.width = W;
  paint.height = H;
  const pctx = paint.getContext('2d');
  const mask = document.createElement('canvas');
  mask.width = cols;
  mask.height = rows;
  const mctx = mask.getContext('2d');
  const mImg = mctx.createImageData(cols, rows);

  const font = `${Math.round(ch * 0.92)}px ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace`;
  const glyphs = new Uint8Array(n);
  for (let i = 0; i < n; i += 1) glyphs[i] = level[i];
  const STEPS = 8; // strengths are bucketed so fillStyle changes stay rare

  function draw({ shown = 1, resolved = 0, flicker = 0.04 } = {}) {
    ctx.clearRect(0, 0, W, H);
    ctx.font = font;
    ctx.textBaseline = 'top';
    let style = '';
    for (let i = 0; i < n; i += 1) {
      const lv = level[i];
      if (!lv || order[i] > shown || order[i] <= resolved) continue;
      if (Math.random() < flicker) glyphs[i] = Math.max(1, Math.min(RAMP.length - 1, lv + ((Math.random() * 5) | 0) - 2));
      else if (Math.random() < 0.08) glyphs[i] = lv;
      // Fresh cells (near the front) burn brighter, then settle.
      const fresh = Math.max(0, 1 - (shown - order[i]) * 8);
      const a = Math.min(1, alpha[i] * (0.3 + 0.7 * (lv / (RAMP.length - 1))) + (red[i] ? 0.3 : 0) + fresh * 0.4);
      const c = red[i] ? RED : PAPER;
      const next = `rgba(${c[0]},${c[1]},${c[2]},${(Math.ceil(a * STEPS) / STEPS).toFixed(3)})`;
      if (next !== style) {
        style = next;
        ctx.fillStyle = style;
      }
      ctx.fillText(RAMP[glyphs[i]], (i % cols) * cw, yOff + ((i / cols) | 0) * ch);
    }
    if (resolved > 0) {
      const m = mImg.data;
      for (let i = 0; i < n; i += 1) m[i * 4 + 3] = order[i] <= resolved ? 255 : 0;
      mctx.putImageData(mImg, 0, 0);
      pctx.globalCompositeOperation = 'copy';
      pctx.drawImage(img, 0, 0, W, H);
      pctx.globalCompositeOperation = 'destination-in';
      pctx.imageSmoothingEnabled = false;
      pctx.drawImage(mask, 0, yOff, W, rows * ch);
      pctx.imageSmoothingEnabled = true;
      pctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(paint, 0, 0);
    }
  }

  return { draw, cols, rows };
}

function mulberry(a) {
  let t = Math.floor(a * 2 ** 31);
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
