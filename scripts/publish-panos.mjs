/**
 * Publishes the 360 photos in hosting/panos/ to Firebase Hosting (project rouh-tassili).
 *
 *   npm run panos:publish
 *
 * Name each photo after its scene: the site id for a site's first scene (sefar.jpg), then
 * sefar-2.jpg, sefar-3.jpg… for its other scenes (listed in the site's scenes). The script copies each
 * one to a file named after its content (sefar.3f9a1c2b7d.jpg), so a changed photo gets
 * a new address and phones download it again, while unchanged ones stay cached forever.
 * It also makes a small thumbnail of each one (the middle of the photo), shown in the scene
 * strip of a tour, and a lighter copy for the website (3072 px wide), so web visitors use less of the
 * free hosting transfer. It then writes panos/manifest.json, which the app reads, and deploys.
 */
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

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
  // the middle third of the photo, which is what you face when a scene opens
  const meta = await sharp(data).metadata();
  const thumb = `${id}.${hash}.thumb.jpg`;
  await sharp(data)
    .extract({ left: Math.round(meta.width / 3), top: Math.round(meta.height * 0.22), width: Math.round(meta.width / 3), height: Math.round(meta.height * 0.56) })
    .resize(360, 300, { fit: 'cover' })
    .jpeg({ quality: 72 })
    .toFile(join(out, thumb));
  const web = `${id}.${hash}.web.jpg`;
  await sharp(data).resize({ width: Math.min(3072, meta.width) }).jpeg({ quality: 70, mozjpeg: true }).toFile(join(out, web));
  panos[id] = { path: `panos/v/${name}`, bytes: data.length, thumb: `panos/v/${thumb}`, web: `panos/v/${web}` };
  console.log(`${id.padEnd(10)} ${(data.length / 1048576).toFixed(1).padStart(5)} MB  ${name}`);
}

writeFileSync(join(src, 'manifest.json'), JSON.stringify({ updated: new Date().toISOString(), panos }, null, 2));
console.log(`\nmanifest.json: ${photos.length} photo(s)`);

if (process.argv.includes('--no-deploy')) process.exit(0);
if (!existsSync(join(root, 'firebase.json'))) throw new Error('firebase.json missing');
execSync('firebase deploy --only hosting --project rouh-tassili', { cwd: root, stdio: 'inherit' });
