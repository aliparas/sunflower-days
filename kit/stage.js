// A small 2D stage for the sites in this folder: a full-window canvas, a clock, glow dots, and dust that writes words.
// Made with code by @aliparas122
import { ease, clamp, dotsOf, filming } from './kit.js';
export function stage(draw, { back = '#000' } = {}) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;touch-action:none'; document.body.prepend(cv); document.body.style.cssText += `;margin:0;height:100vh;overflow:hidden;background:${back}`; document.documentElement.style.background = back;
  const S = { cv, g, W: 0, H: 0, D: 1, t: 0, t0: performance.now(), px: 0, py: 0, down: false, sized: [], restart() { S.t0 = performance.now(); S.t = 0; last = 0; } }; let last = 0;
  const size = () => { S.D = filming ? devicePixelRatio : Math.min(devicePixelRatio, 2); S.W = innerWidth; S.H = innerHeight; cv.width = Math.round(S.W * S.D); cv.height = Math.round(S.H * S.D); for (const f of S.sized) f(S.W, S.H); };
  S.onSize = f => { S.sized.push(f); f(S.W, S.H); }; size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { S.px = e.clientX; S.py = e.clientY; }); addEventListener('pointerdown', e => { S.px = e.clientX; S.py = e.clientY; S.down = true; }); addEventListener('pointerup', () => S.down = false);
  S.start = () => { const f = () => { requestAnimationFrame(f); const t = (performance.now() - S.t0) / 1000, dt = clamp(t - last, 0, .05); last = t; S.t = t; g.setTransform(S.D, 0, 0, S.D, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; draw(g, t, dt, S.W, S.H); }; f(); };
  return S;
}
const sprites = {};
export function glow(g, x, y, r, col, a = 1) {                     // a soft round light
  let c = sprites[col]; if (!c) { c = sprites[col] = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), l = k.createRadialGradient(32, 32, 0, 32, 32, 32), [R, G, B] = rgb(col); l.addColorStop(0, `rgba(${R},${G},${B},1)`); l.addColorStop(.18, `rgba(${R},${G},${B},.62)`); l.addColorStop(.45, `rgba(${R},${G},${B},.16)`); l.addColorStop(1, `rgba(${R},${G},${B},0)`); k.fillStyle = l; k.fillRect(0, 0, 64, 64); }
  if (a <= .003 || r <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
}
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const blend = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(t)).toString(16).padStart(2, '0')).join(''); };
export function sky(g, W, H, ...stops) { const l = g.createLinearGradient(0, 0, 0, H); stops.forEach((c, i) => Array.isArray(c) ? l.addColorStop(c[0], c[1]) : l.addColorStop(i / (stops.length - 1), c)); g.fillStyle = l; g.fillRect(0, 0, W, H); }
export const stars = n => Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random(), Math.random() * 9]);
export function drawStars(g, S, W, H, t, a = 1, col = '#ffffff') { g.fillStyle = col; for (const [x, y, s, p] of S) { g.globalAlpha = a * (.25 + .75 * s * s) * (.7 + .3 * Math.sin(t * (1 + s * 2) + p)); const r = .5 + s * s * s * 1.3; g.fillRect(x * W - r / 2, y * H - r / 2, r, r); } g.globalAlpha = 1; }
// dust that flies from where it is to a drawing (words) and stays there
export function dust(drawing, n, w = 900, h = 420) {
  const to = dotsOf(drawing, n, w, h), r = to.map(() => [Math.random(), Math.random(), Math.random()]);
  return { n, to, r, draw(g, age, from, { x, y, width, col = () => '#ffffff', size = 3.4, spread = 1.5, fly = 2.4, swirl = 60, add = true, t = 0, dot = glow }) {
    if (add) g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const [a, b, c] = r[i], k = ease((age - a * spread) / fly); if (age < a * spread) continue; const f = from(i, a, b, c), s = Math.sin(k * Math.PI) * swirl;
      const X = f[0] + (x + to[i][0] * width - f[0]) * k + Math.cos(b * 40 + t) * s + Math.sin(t * 1.7 + a * 50) * .8, Y = f[1] + (y - to[i][1] * width - f[1]) * k + Math.sin(b * 60 + t) * s * .7 + Math.cos(t * 1.4 + b * 50) * .8; dot(g, X, Y, size * (.6 + c * .8), col(i, c), clamp((age - a * spread) * 3) * (.65 + .35 * Math.sin(t * 3 + a * 30))); }
    g.globalCompositeOperation = 'source-over';
  } };
}
