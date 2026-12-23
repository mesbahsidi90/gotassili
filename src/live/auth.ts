import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_KEY } from '@/data/firestore';

/**
 * Firebase sign-in over REST, kept on the phone. By default anonymous: a stable id (uid) for the
 * phone, used by the rules for booking requests and a guide's live session (no name, no e-mail).
 * With "Sign in with Google" the same session becomes the visitor's Google account.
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

/** Whether this phone already signed in, anonymously or with Google. */
export async function hasSession() {
  return current !== null || (await AsyncStorage.getItem(KEY).catch(() => null)) !== null;
}

/** The visitor's Google account, once signed in. */
export type Profile = { uid: string; email: string; name: string; photo: string };

async function idp(googleIdToken: string, link?: string) {
  return post(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${API_KEY}`,
    JSON.stringify({
      postBody: `id_token=${encodeURIComponent(googleIdToken)}&providerId=google.com`,
      requestUri: 'http://localhost',
      returnSecureToken: true,
      ...(link ? { idToken: link } : {}),
    }),
    'application/json',
  );
}

/**
 * Signs in with a Google id token. The phone's anonymous account is upgraded in place when it can
 * be (its requests stay its own); when that Google account is already known, it signs in to it.
 */
export async function signInWithGoogle(googleIdToken: string): Promise<Profile> {
  const anon = await liveAuth().catch(() => null);
  let r;
  try {
    r = await idp(googleIdToken, anon?.idToken);
  } catch {
    r = await idp(googleIdToken);
  }
  current = { uid: r.localId, idToken: r.idToken, refreshToken: r.refreshToken, expiresAt: Date.now() + Number(r.expiresIn) * 1000 };
  await AsyncStorage.setItem(KEY, JSON.stringify(current)).catch(() => {});
  return { uid: r.localId, email: r.email ?? '', name: r.displayName ?? r.fullName ?? '', photo: r.photoUrl ?? '' };
}

/** Forgets the session on this phone; the next call to liveAuth() starts a new anonymous one. */
export async function signOut() {
  current = null;
  await AsyncStorage.removeItem(KEY).catch(() => {});
}
