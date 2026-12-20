/**
 * Images for the landing page (hosting/index.html): the app's photos as light WebP files in
 * hosting/site/img/, and their credits in hosting/site/credits.json (CC BY-SA asks for them).
 *
 *   node scripts/build-site-assets.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(join(root, 'src/data/photos.ts'), 'utf8');
const credits = {};
for (const m of src.matchAll(/^  (\w+): \{\s*src: require\('@\/assets\/photos\/([\w-]+)\.jpg'\),\s*file: "((?:[^"\\]|\\.)*)",\s*author: "([^"]*)",\s*license: "([^"]*)",\s*page: "([^"]*)"/gm)) {
  const [, key, file, , author, license, page] = m;
  const width = key === 'hero' ? 1920 : 900;
  await sharp(join(root, 'assets/photos', `${file}.jpg`)).resize({ width, withoutEnlargement: true }).webp({ quality: 72 }).toFile(join(root, 'hosting/site/img', `${key}.webp`));
  credits[key] = { author, license, page };
}
for (const [name, w] of [['logo-on-dark', 520], ['icon', 192]]) {
  await sharp(join(root, 'assets/images', `${name}.png`)).resize({ width: w }).png().toFile(join(root, 'hosting/site/img', `${name}.png`));
}
writeFileSync(join(root, 'hosting/site/credits.json'), JSON.stringify(credits, null, 2));
console.log(Object.keys(credits).length, 'photos');
