import { liveAuth } from './auth';

/**
 * Guided tours in sync, over the Firebase Realtime Database REST API (no SDK):
 * a guide's phone owns /live/{CODE} = { owner, site, spot, at, viewers }, and every visitor
 * streams that node (Server-Sent Events) so the guide's moves arrive within a second.
 * Only small commands travel; the 360 photos are already on the phones.
 * Rules: database.rules.json.
 */
export const RTDB = 'https://rouh-tassili-default-rtdb.europe-west1.firebasedatabase.app';

export type LiveState = {
  owner: string;
  site: string;
  /** index of the point the guide is showing, -1 for none */
  spot: number;
  /** server time of the guide's last move */
  at: number;
  viewers?: Record<string, number>;
};

/** Codes people read aloud and type: no 0/O, 1/I/L. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_RE = /^[A-Z2-9]{5}$/;
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const newCode = () => Array.from({ length: 5 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('');
/** A session the guide has not touched for this long is treated as over. */
export const STALE_MS = 12 * 3600_000;
const now = { '.sv': 'timestamp' };

async function call(path: string, method: string, body?: unknown, auth = true) {
  const token = auth ? `?auth=${(await liveAuth()).idToken}` : '';
  const res = await fetch(`${RTDB}/${path}.json${token}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`live ${res.status}`);
  return res.json();
}

/** Opens a new session owned by this phone; returns its code. */
export async function createSession(site: string): Promise<string> {
  const { uid } = await liveAuth();
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    try {
      // the rules refuse to overwrite a session that exists, so a taken code fails here
      await call(`live/${code}`, 'PUT', { owner: uid, site, spot: -1, at: now });
      return code;
    } catch {}
  }
  throw new Error('no free code');
}

export const moveSession = (code: string, change: { site?: string; spot?: number }) => call(`live/${code}`, 'PATCH', { ...change, at: now });
export const endSession = (code: string) => call(`live/${code}`, 'DELETE');
/** A visitor's "still here", counted by the guide's screen. */
export const heartbeat = (code: string, viewer: string) => call(`live/${code}/viewers/${viewer}`, 'PUT', now, false);
export const newViewerId = () => Array.from({ length: 10 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');

/** Applies a stream event (put = replace, patch = merge) at a path like "/spot" or "/viewers/abc". */
function applyAt(tree: any, parts: string[], data: any, merge: boolean): any {
  if (!parts.length) {
    if (!merge) return data ?? null;
    const out = { ...(tree && typeof tree === 'object' ? tree : {}) };
    for (const [k, v] of Object.entries(data ?? {})) {
      if (v === null) delete out[k];
      else out[k] = v;
    }
    return Object.keys(out).length ? out : null;
  }
  const [head, ...rest] = parts;
  const base = tree && typeof tree === 'object' ? { ...tree } : {};
  const child = applyAt(base[head], rest, data, merge);
  if (child === null || child === undefined) delete base[head];
  else base[head] = child;
  return Object.keys(base).length ? base : null;
}

export type WatchStatus = 'connecting' | 'live' | 'offline';

/**
 * Streams /live/{code}. onState gets the whole session each time it changes (null: no session).
 * Reconnects by itself. Returns a function that stops the stream.
 * Built on XMLHttpRequest, which hands over the response as it arrives on Android, iOS and web.
 */
export function watchSession(code: string, onState: (s: LiveState | null) => void, onStatus?: (s: WatchStatus) => void) {
  let stopped = false;
  let xhr: XMLHttpRequest | null = null;
  let tree: any = null;
  let retry: ReturnType<typeof setTimeout> | null = null;
  let wait = 1000;

  const connect = () => {
    if (stopped) return;
    onStatus?.('connecting');
    let seen = 0;
    let buffer = '';
    const req = new XMLHttpRequest();
    xhr = req;
    req.open('GET', `${RTDB}/live/${code}.json`);
    req.setRequestHeader('Accept', 'text/event-stream');
    const read = () => {
      const text = req.responseText ?? '';
      if (text.length <= seen) return;
      buffer += text.slice(seen);
      seen = text.length;
      let cut: number;
      while ((cut = buffer.indexOf('\n\n')) >= 0) {
        const block = buffer.slice(0, cut);
        buffer = buffer.slice(cut + 2);
        const event = /^event: ?(.*)$/m.exec(block)?.[1]?.trim();
        const data = /^data: ?(.*)$/m.exec(block)?.[1];
        if (event === 'put' || event === 'patch') {
          try {
            const msg = JSON.parse(data ?? 'null');
            tree = applyAt(tree, String(msg.path).split('/').filter(Boolean), msg.data, event === 'patch');
            wait = 1000;
            onStatus?.('live');
            onState(tree);
          } catch {}
        } else if (event === 'cancel' || event === 'auth_revoked') {
          req.abort();
          again();
        }
      }
    };
    const again = () => {
      if (stopped || xhr !== req) return;
      xhr = null;
      onStatus?.('offline');
      retry = setTimeout(connect, wait);
      wait = Math.min(wait * 2, 15000);
    };
    req.onreadystatechange = () => {
      if (req.readyState === 3 || req.readyState === 4) read();
      if (req.readyState === 4) again();
    };
    req.onprogress = read;
    req.onerror = again;
    req.send();
  };

  connect();
  return () => {
    stopped = true;
    if (retry) clearTimeout(retry);
    xhr?.abort();
    xhr = null;
  };
}

/** Visitors seen in the last 70 s (they say "still here" every 25 s), by the server's clock. */
export function countViewers(s: LiveState | null, serverNow: number) {
  return Object.values(s?.viewers ?? {}).filter((t) => serverNow - t < 70_000).length;
}
