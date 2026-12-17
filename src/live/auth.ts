import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_KEY } from '@/data/firestore';

/**
 * Anonymous Firebase sign-in over REST, kept on the phone: gives a guide's phone a stable id
 * (uid) that the Realtime Database rules use to let only that phone steer its session.
 * No name, no e-mail.
 */
type Saved = { uid: string; idToken: string; refreshToken: string; expiresAt: number };
const KEY = 'rouh-tassili/live-auth/v1';
let current: Saved | null = null;
let pending: Promise<Saved> | null = null;

async function post(url: string, body: string, type: string) {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': type }, body });
  if (!res.ok) throw new Error(`auth ${res.status}`);
  return res.json();
}

async function fresh(): Promise<Saved> {
  if (!current) {
    const raw = await AsyncStorage.getItem(KEY).catch(() => null);
    current = raw ? JSON.parse(raw) : null;
  }
  if (current && current.expiresAt - Date.now() > 120_000) return current;
  let next: Saved;
  if (current) {
    const r = await post(
      `https://securetoken.googleapis.com/v1/token?key=${API_KEY}`,
      `grant_type=refresh_token&refresh_token=${encodeURIComponent(current.refreshToken)}`,
      'application/x-www-form-urlencoded',
    );
    next = { uid: r.user_id, idToken: r.id_token, refreshToken: r.refresh_token, expiresAt: Date.now() + Number(r.expires_in) * 1000 };
  } else {
    const r = await post(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`, JSON.stringify({ returnSecureToken: true }), 'application/json');
    next = { uid: r.localId, idToken: r.idToken, refreshToken: r.refreshToken, expiresAt: Date.now() + Number(r.expiresIn) * 1000 };
  }
  current = next;
  await AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  return next;
}

/** uid and a valid id token for this phone, signing in anonymously the first time. */
export function liveAuth(): Promise<Saved> {
  pending ??= fresh().finally(() => {
    pending = null;
  });
  return pending;
}
