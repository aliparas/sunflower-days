// A tiny web server for this site. No install needed.   Made with code by @aliparas122
//   npm start
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), port = +(process.env.PORT || 5173);
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', gif: 'image/gif', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', mp4: 'video/mp4', mp3: 'audio/mpeg', wav: 'audio/wav', glb: 'model/gltf-binary', wasm: 'application/wasm', pdf: 'application/pdf' };
const server = http.createServer((q, r) => {
  let p; try { p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); } catch { r.writeHead(400).end(); return; }
  if (p !== root && !p.startsWith(root + path.sep) || /[\\/]\.(git|env)/.test(p)) { r.writeHead(403).end(); return; }
  fs.stat(p, (e, s) => {
    if (!e && s.isDirectory()) { if (!q.url.split('?')[0].endsWith('/')) { r.writeHead(302, { Location: q.url.split('?')[0] + '/' }).end(); return; } p = path.join(p, 'index.html'); }
    fs.stat(p, (e, s) => {
      if (e || !s.isFile()) { r.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); return; }
      const h = { 'Content-Type': TYPE[path.extname(p).slice(1).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' }, m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || '');
      if (m && (m[1] || m[2])) { const a = m[1] ? +m[1] : Math.max(0, s.size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], s.size - 1) : s.size - 1; if (a > b) { r.writeHead(416).end(); return; } r.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${b}/${s.size}`, 'Content-Length': b - a + 1 }); fs.createReadStream(p, { start: a, end: b }).pipe(r); }
      else { r.writeHead(200, { ...h, 'Content-Length': s.size }); q.method === 'HEAD' ? r.end() : fs.createReadStream(p).pipe(r); }
    });
  });
});
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is busy. Try: PORT=5180 npm start` : e.message); process.exit(1); });
server.listen(port, '127.0.0.1', () => console.log(`Open http://localhost:${port}/`));
