/**
 * Builds the web app into hosting/app/, served at gotassili.com/app (and rouh-tassili.web.app/app).
 *
 *   npm run web:build          then   npx firebase deploy --only hosting --project rouh-tassili
 */
import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'hosting', 'app');
rmSync(out, { recursive: true, force: true });
execSync(`npx expo export --platform web --output-dir "${out}" --clear`, {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, GOTASSILI_WEB_BASE: '/app' },
});
console.log('\nWeb app built in hosting/app/');
