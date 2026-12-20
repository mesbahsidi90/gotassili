/** The web app on port 8082, reading the local Firestore emulator (started separately) instead of the live data. */
import { spawn } from 'node:child_process';

spawn('npx', ['expo', 'start', '--web', '--port', '8082'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, EXPO_PUBLIC_FIRESTORE_EMULATOR: '1', BROWSER: 'none' },
});
