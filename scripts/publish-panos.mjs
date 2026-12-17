/**
 * Publishes the 360 photos in hosting/panos/ to Firebase Hosting (project rouh-tassili).
 *
 *   npm run panos:publish
 *
 * Name each photo after its site id (sefar.jpg, jabbaren.jpg, …). The script copies each
 * one to a file named after its content (sefar.3f9a1c2b7d.jpg), so a changed photo gets
 * a new address and phones download it again, while unchanged ones stay cached forever.
 * It then writes panos/manifest.json, which the app reads, and deploys.
 */
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = join(root, 'hosting', 'panos');
const out = join(src, 'v');

const photos = readdirSync(src).filter((f) => /\.(jpe?g|png)$/i.test(f) && statSync(join(src, f)).isFile());
if (photos.length === 0) {
  console.error('No photos in hosting/panos/. Add files such as sefar.jpg, then run again.');
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const panos = {};
for (const file of photos) {
  const id = file.replace(/\.[^.]+$/, '').toLowerCase();
  const data = readFileSync(join(src, file));
  const hash = createHash('sha1').update(data).digest('hex').slice(0, 10);
  const name = `${id}.${hash}${extname(file).toLowerCase()}`;
  copyFileSync(join(src, file), join(out, name));
  panos[id] = { path: `panos/v/${name}`, bytes: data.length };
  console.log(`${id.padEnd(10)} ${(data.length / 1048576).toFixed(1).padStart(5)} MB  ${name}`);
}

writeFileSync(join(src, 'manifest.json'), JSON.stringify({ updated: new Date().toISOString(), panos }, null, 2));
console.log(`\nmanifest.json: ${photos.length} photo(s)`);

if (process.argv.includes('--no-deploy')) process.exit(0);
if (!existsSync(join(root, 'firebase.json'))) throw new Error('firebase.json missing');
execSync('firebase deploy --only hosting --project rouh-tassili', { cwd: root, stdio: 'inherit' });
