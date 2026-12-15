// Generates stand-in 360° panoramas (equirectangular, 2:1) for each site.
// Replace the files in assets/panos/ with real 360 photos later (same file names).
// Usage: node scripts/make-placeholder-panos.mjs
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const W = 2048;
const H = 1024;
const HORIZON = H / 2;

const palettes = {
  sefar: { sky: '#E9C9A0', far: '#B57A54', near: '#7E4A33', ground: '#D8A878', seed: 1 },
  jabbaren: { sky: '#DCC3A7', far: '#A86B4A', near: '#6E3F2C', ground: '#CFA27A', seed: 2 },
  tin: { sky: '#F0D2A8', far: '#C08456', near: '#874B30', ground: '#E0B283', seed: 3 },
  vache: { sky: '#EAD5B8', far: '#9C7458', near: '#6B4A36', ground: '#C9A27E', seed: 4 },
  iherir: { sky: '#D9E1D4', far: '#9E7A5E', near: '#5E4A3A', ground: '#6F8A5B', seed: 5 },
  admer: { sky: '#F2C99A', far: '#D99A5B', near: '#C07B40', ground: '#E8B477', seed: 6 },
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const TAU = Math.PI * 2;

// Periodic skyline: sum of sines whose periods divide the width, so the image wraps seamlessly.
function skyline(x, seed, base, amp, flat) {
  const u = (x / W) * TAU;
  let h = 0;
  for (let k = 1; k <= 6; k++) {
    h += Math.sin(u * (k * 2 + seed) + seed * k * 1.7) / k;
  }
  const mesa = Math.max(0, h - flat) * amp; // flat-topped mesas: clip the low parts
  return base - Math.min(mesa, amp * 0.9);
}

function render(id, p) {
  const png = new PNG({ width: W, height: H });
  const sky = hex(p.sky);
  const skyTop = mix(sky, [120, 150, 190], 0.45);
  const far = hex(p.far);
  const near = hex(p.near);
  const ground = hex(p.ground);
  const groundDark = mix(ground, [40, 28, 20], 0.45);
  const sunX = W * 0.72;
  const sunY = HORIZON - 150;

  for (let x = 0; x < W; x++) {
    const farTop = skyline(x, p.seed, HORIZON - 6, 70, 0.2);
    const nearTop = skyline(x + 300, p.seed + 3, HORIZON + 18, 150, 0.75);
    for (let y = 0; y < H; y++) {
      let c;
      if (y < farTop) {
        const t = Math.min(1, y / HORIZON);
        c = mix(skyTop, sky, t * t);
        const dx = Math.min(Math.abs(x - sunX), W - Math.abs(x - sunX));
        const d = Math.hypot(dx, y - sunY);
        if (d < 46) c = [255, 244, 223];
        else if (d < 120) c = mix([255, 244, 223], c, (d - 46) / 74);
      } else if (y < nearTop) {
        c = mix(far, mix(far, sky, 0.25), Math.max(0, (HORIZON - y) / 80));
      } else if (y < HORIZON + 40) {
        c = near;
      } else {
        const t = (y - HORIZON - 40) / (H - HORIZON - 40);
        const dune = Math.sin((x / W) * TAU * 7 + y / 40) * 0.06;
        c = mix(ground, groundDark, Math.min(1, Math.max(0, t * 0.9 + dune)));
      }
      const i = (y * W + x) * 4;
      png.data[i] = c[0];
      png.data[i + 1] = c[1];
      png.data[i + 2] = c[2];
      png.data[i + 3] = 255;
    }
  }
  const out = path.join('assets', 'panos', `${id}.png`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, PNG.sync.write(png, { colorType: 2 }));
  console.log('wrote', out);
}

for (const [id, p] of Object.entries(palettes)) render(id, p);
