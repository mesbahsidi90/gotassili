/**
 * Turns film.html into a video with the installed Chrome or Edge (no other tool needed).
 *   node film/make-film.mjs ar          records film/out/jebrine-ar.mp4 (takes as long as the film)
 *   node film/make-film.mjs ar web      the light copy for the website (hosting/site/film/)
 *   node film/make-film.mjs ar phone    the lightest copy, for the app's story (jebrine-ar-phone.mp4 there)
 *   node film/make-film.mjs ar stills   one picture per scene
 * A third word picks another film, film/stories/<name>.js :  node film/make-film.mjs ar web ksour
 * The narrator's lines are film/voice/<lang>-<scene>.mp3 (other films: film/voice/<name>/); without them the film has music only.
 * MAX=10 records only the first 10 seconds.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { flatten } from './mp4-flat.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), out = join(root, 'film/out');
const film = (process.argv[4] ?? 'jebrine').replace(/[^\w-]/g, ''), lang = process.argv[2] ?? 'ar', mode = process.argv[3] === 'stills' ? 'stills' : ['web', 'phone'].includes(process.argv[3]) ? `rec&${process.argv[3]}` : 'rec';
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
if (!browser) throw new Error('Chrome or Edge not found');
fs.mkdirSync(out, { recursive: true });

let child;
const profile = fs.mkdtempSync(join(os.tmpdir(), 'film-'));
const finish = (code) => { child?.kill(); server.close(); setTimeout(() => { try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} process.exit(code); }, 800); };
const server = http.createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (req.method === 'POST') {
    const name = basename(path), parts = [];
    req.on('data', (d) => parts.push(d)).on('end', () => {
      const body = Buffer.concat(parts); res.end('ok');
      if (name === 'done') { console.log('done', body.toString()); finish(0); }
      else if (name === 'error') { console.error(body.toString()); finish(1); }
      else { fs.writeFileSync(join(out, name), name.endsWith('.mp4') ? flatten(body) : body); console.log(name, Math.round(body.length / 1024) + ' KB'); }
    });
    return;
  }
  const font = path.match(/^\/fonts\/([\w-]+)\/(\w+)\/(\w+)\.ttf$/);
  const file = path === '/' ? join(root, 'film/film.html') : path === '/logo.png' ? join(root, 'assets/brand/go-tassili-on-light.png') : /^\/voice\/([\w-]+\/)?\w+-\d\.mp3$/.test(path) ? join(root, 'film', path) : /^\/story\/[\w-]+\.js$/.test(path) ? join(root, 'film/stories', basename(path)) : font ? join(root, 'node_modules/@expo-google-fonts', font[1], font[2], font[3] + '.ttf') : null;
  if (!file || !fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
  if (path === '/') res.setHeader('content-type', 'text/html; charset=utf-8');
  res.end(fs.readFileSync(file));
}).listen(0, '127.0.0.1', () => {
  child = spawn(browser, ['--headless=new', '--mute-audio', '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', `--user-data-dir=${profile}`, '--window-size=1280,720', `http://127.0.0.1:${server.address().port}/?film=${film}&lang=${lang}&${mode}${process.env.MAX ? '&max=' + process.env.MAX : ''}`], { stdio: 'ignore' });
});
setTimeout(() => { console.error('timed out'); finish(1); }, 300000).unref();
