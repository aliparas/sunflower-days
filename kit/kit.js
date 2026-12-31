// Small helpers shared by the sites in this folder: handwriting, captions, soft bells, the credit line.
// Made with code by @aliparas122
const here = new URL('.', import.meta.url).href;
const css = document.createElement('style');
css.textContent = `@font-face{font-family:Pen;src:url(${here}pen.woff2)}@font-face{font-family:Serif2;src:url(${here}serif.woff2)}@font-face{font-family:Serif2;font-style:italic;src:url(${here}serif-italic.woff2)}
.k-credit{position:fixed;left:0;right:0;bottom:9px;text-align:center;font:12px Georgia,serif;color:var(--ink,#f3e6cf);opacity:.7;pointer-events:none;z-index:5}
.k-line{position:fixed;left:50%;transform:translateX(-50%);width:min(92vw,620px);text-align:center;font-family:Pen,cursive;color:var(--ink,#f3e6cf);line-height:1.02;pointer-events:none;opacity:0;transition:opacity .7s;z-index:4;text-shadow:0 2px 14px var(--shade,rgba(0,0,0,.55));white-space:pre-line}
.k-line.on{opacity:1}
.k-bar{position:fixed;left:0;right:0;bottom:34px;display:flex;justify-content:center;gap:10px;flex-wrap:wrap;z-index:6}
.k-bar button,.k-bar label{font:22px/1 Pen,cursive;color:var(--ink,#f3e6cf);background:var(--btn,rgba(0,0,0,.28));border:1.4px solid currentColor;border-radius:7px;padding:8px 18px 10px;cursor:pointer}
.k-bar button:hover,.k-bar button:focus-visible,.k-bar label:hover{background:var(--ink,#f3e6cf);color:var(--back,#1a1626)}.k-bar input{position:absolute;opacity:0;width:1px}
.k-card{position:fixed;left:50%;bottom:92px;width:min(84vw,330px);transform:translate(-50%,24px) rotate(-1.4deg);background:#fbf6e8;color:#2c2a35;padding:17px 22px 18px;text-align:center;font:25px/1.08 Pen,cursive;box-shadow:0 12px 40px rgba(0,0,0,.45);opacity:0;transition:opacity .45s,transform .6s cubic-bezier(.2,.9,.3,1.2);pointer-events:none;z-index:5;white-space:pre-line}
.k-card.on{opacity:1;transform:translate(-50%,0) rotate(-1.4deg)}.k-card small{display:block;font:italic 13px Georgia,serif;color:#a1493f;margin-bottom:6px}
.film .k-bar{display:none}.film .k-card{bottom:30px}.film .k-credit{bottom:6px;font-size:11px}
canvas:focus-visible{outline:2px solid var(--ink,#f3e6cf);outline-offset:-5px}`;
document.head.append(css);
const el = (c, t) => { const e = document.createElement('div'); e.className = c; if (t) e.textContent = t; document.body.append(e); return e; };
export const credit = (t = 'made with code by @aliparas122') => el('k-credit', t);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (new URLSearchParams(location.search).has('film')) document.body.classList.add('film');   // the reel hides the buttons
export const filming = document.body.classList.contains('film');

const lines = {};                                                // one line of handwriting per place on the screen
export function line(text, { place = 'top', size = 40, at = place === 'top' ? '8%' : '70%', hold = 0 } = {}) {
  const l = lines[place] ||= el('k-line'); clearTimeout(l.t); clearTimeout(l.h);
  if (!text) { l.classList.remove('on'); return; }
  const put = () => { l.textContent = text; l.style.top = at; l.style.fontSize = `min(${size}px, 10.5vw)`; l.classList.add('on'); if (hold) l.h = setTimeout(() => l.classList.remove('on'), hold * 1000); };
  if (l.classList.contains('on') && l.textContent !== text) { l.classList.remove('on'); l.t = setTimeout(put, 450); } else put();
}
let paper; export function card(small, text, hold = 4.5) {       // a paper note at the bottom
  paper ||= el('k-card'); paper.setAttribute('aria-live', 'polite'); clearTimeout(paper.h); if (!text) { paper.classList.remove('on'); return; }
  paper.innerHTML = ''; if (small) { const s = document.createElement('small'); s.textContent = small; paper.append(s); } paper.append(text); paper.classList.remove('on'); void paper.offsetWidth; paper.classList.add('on');
  if (hold) paper.h = setTimeout(() => paper.classList.remove('on'), hold * 1000);
}
let bar; export function button(text, fn) { bar ||= el('k-bar'); const b = document.createElement('button'); b.textContent = text; b.onclick = e => { wake(); fn(e); }; bar.append(b); return b; }
export function photoButton(text, fn) { bar ||= el('k-bar'); const l = document.createElement('label'), i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; l.append(text, i); i.onchange = () => { const f = i.files[0]; if (!f) return; const m = new Image(); m.onload = () => fn(m); m.src = URL.createObjectURL(f); }; bar.append(l); return l; }

let audio, room; const NOTES = { major: [0, 2, 4, 7, 9], minor: [0, 3, 5, 7, 10], raga: [0, 1, 4, 7, 8] };
export function wake() { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; if (!audio) { audio = new A(); room = audio.createGain(); const d = audio.createDelay(1), f = audio.createGain(), w = audio.createGain(); d.delayTime.value = .27; f.gain.value = .34; w.gain.value = .3; room.connect(audio.destination); room.connect(d); d.connect(f); f.connect(d); d.connect(w); w.connect(audio.destination); } audio.resume(); }
if (filming) wake(); else addEventListener('pointerdown', wake);
export const hz = (n, scale = 'major', root = 261.6) => root * 2 ** ((NOTES[scale][((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
export function chime(n, vol = .5, delay = 0, { scale = 'major', long = 1.5, root = 261.6 } = {}) {
  if (!audio) return; const t = audio.currentTime + .01 + delay, f = hz(n, scale, root);
  for (const [k, v, l] of [[1, 1, 1], [2, .35, .6], [2.76, .22, .35], [5.4, .07, .15]]) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v * .2, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + long * l); o.connect(g); g.connect(room); o.start(t); o.stop(t + long * l + .05); }
}
export function whoosh(vol = .3, sec = .9, from = 400, to = 3200) {
  if (!audio) return; const t = audio.currentTime + .01, n = audio.createBuffer(1, audio.sampleRate * sec | 0, audio.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = n; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + sec); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * .5, t + sec * .35); g.gain.exponentialRampToValueAtTime(.0001, t + sec); s.connect(f); f.connect(g); g.connect(room); s.start(t);
}
export function thump(vol = .5, f = 70) { if (!audio) return; const t = audio.currentTime + .01, o = audio.createOscillator(), g = audio.createGain(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + .2); g.gain.setValueAtTime(vol * .7, t); g.gain.exponentialRampToValueAtTime(.001, t + .4); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .45); }
export const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;

// turns words (or any drawing) into dots: gives back [x, y] pairs, about -0.5..0.5 wide, y up
export function dotsOf(draw, count, w = 900, h = 500) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x, w, h);
  const d = x.getImageData(0, 0, w, h).data, on = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 120) on.push((i - 3) / 4);
  return Array.from({ length: count }, () => { const p = on[Math.random() * on.length | 0] ?? 0; return [((p % w) + Math.random()) / w - .5, (h / 2 - Math.floor(p / w) - Math.random()) / w]; });
}
export const words = (...rows) => (x, w, h) => { let y = h / 2 - rows.reduce((a, r) => a + r[1], 0) / 2; for (const [t, size, font = 'Pen, cursive'] of rows) { let s = size; do x.font = `${s}px ${font}`; while (x.measureText(t).width > w * .96 && (s -= 2) > 10); x.fillText(t, w / 2, y + size / 2); y += size; } };
export const fonts = Promise.all(['20px Pen', '20px Serif2', 'italic 20px Serif2'].map(f => document.fonts.load(f))).catch(() => {});
// a tap (not a drag) on an element
export function onTap(e, fn) { let a; e.addEventListener('pointerdown', p => { a = [p.clientX, p.clientY, performance.now()]; }); e.addEventListener('pointerup', p => { if (a && Math.hypot(p.clientX - a[0], p.clientY - a[1]) < 9 && performance.now() - a[2] < 600) fn(p.clientX, p.clientY); a = 0; }); }
