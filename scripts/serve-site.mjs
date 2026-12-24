/** Shows hosting/ at http://localhost:5055 without Firebase (no sign-in needed). Supports video seeking. */
import fs from 'node:fs';
import http from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../hosting', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.mp4': 'video/mp4' };
http.createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  let file = join(root, path); if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!fs.existsSync(file)) { const top = path.split(/[\\/]/)[1]; file = ['app', 'admin'].includes(top) ? join(root, top, 'index.html') : ''; }
  if (!file || !fs.existsSync(file)) { res.statusCode = 404; return res.end('404'); }
  const size = fs.statSync(file).size, m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? ''), from = m ? +m[1] : 0, to = m?.[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (from >= size && size) { res.writeHead(416, { 'content-range': `bytes */${size}` }); return res.end(); }
  res.writeHead(m ? 206 : 200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'accept-ranges': 'bytes', 'content-length': to - from + 1, 'cache-control': 'no-cache', ...(m && { 'content-range': `bytes ${from}-${to}/${size}` }) });
  fs.createReadStream(file, { start: from, end: Math.max(to, 0) }).on('error', () => res.destroy()).pipe(res);
}).listen(5055, '127.0.0.1');
