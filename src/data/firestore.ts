/**
 * Minimal Firestore REST client for the app (no SDK, works in Expo Go and offline-first).
 * The app only reads published content and adds 1 to anonymous usage counters; what is
 * allowed is decided by firestore.rules at the project root.
 */
// `npm run web:emu`: reads the local Firestore emulator (test data) instead of the live database
const EMULATOR = process.env.EXPO_PUBLIC_FIRESTORE_EMULATOR === '1';
const PROJECT = EMULATOR ? 'demo-gotassili' : 'rouh-tassili';
export const API_KEY = 'AIzaSyCH6TjuTW5XWIFiIuzxWgrN2P83HKqypnM'; // public web key, safe to ship
const ROOT = `projects/${PROJECT}/databases/(default)/documents`;
const BASE = `${EMULATOR ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'}/v1/${ROOT}`;

type Value =
  | { nullValue: null }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { stringValue: string }
  | { timestampValue: string }
  | { arrayValue: { values?: Value[] } }
  | { mapValue: { fields?: Record<string, Value> } };

function decode(v: Value): unknown {
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('stringValue' in v) return v.stringValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(decode);
  if ('mapValue' in v) return decodeFields(v.mapValue.fields ?? {});
  return undefined;
}

const decodeFields = (fields: Record<string, Value>) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, decode(v)]));

async function call(path: string, body: unknown, timeoutMs = 10000, idToken?: string) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}:${path}?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(idToken ? { authorization: `Bearer ${idToken}` } : {}) },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`Firestore ${path}: HTTP ${res.status}`);
    return res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Documents of a collection where `field == true` (published / active), with their ids. */
export async function listWhereTrue<T>(collection: string, field: string): Promise<(T & { id: string })[]> {
  const rows: { document?: { name: string; fields?: Record<string, Value> } }[] = await call('runQuery', {
    structuredQuery: {
      from: [{ collectionId: collection }],
      where: { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: { booleanValue: true } } },
    },
  });
  return rows
    .filter((r) => r.document)
    .map((r) => ({ id: r.document!.name.split('/').pop()!, ...(decodeFields(r.document!.fields ?? {}) as T) }));
}

/** The signed-in visitor's own documents of a collection (their `uid` is on them), with their ids. */
export async function listMine<T>(collection: string, uid: string, idToken: string): Promise<(T & { id: string })[]> {
  const query = {
    structuredQuery: {
      from: [{ collectionId: collection }],
      where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: uid } } },
    },
  };
  const rows: { document?: { name: string; fields?: Record<string, Value> } }[] = await call('runQuery', query, 10000, idToken);
  return rows
    .filter((r) => r.document)
    .map((r) => ({ ...(decodeFields(r.document!.fields ?? {}) as T), id: r.document!.name.split('/').pop()! }));
}

type Plain = string | number | boolean | Plain[] | { [k: string]: Plain };

function encode(v: Plain): Value {
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encode) } };
  if (typeof v === 'object') return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)])) } };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  return { stringValue: v };
}

const newId = () => Array.from({ length: 20 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 62)]).join('');

/**
 * Creates a document signed in as the phone's anonymous user, with `createdAt` set to the
 * server time (the rules check it). Used for booking requests.
 */
export async function createSigned(collection: string, data: Record<string, string | number | boolean>, idToken: string) {
  const id = newId();
  await call(
    'commit',
    {
      writes: [
        {
          update: { name: `${ROOT}/${collection}/${id}`, fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encode(v)])) },
          currentDocument: { exists: false },
          updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }],
        },
      ],
    },
    15000,
    idToken,
  );
  return id;
}

/** Adds 1 to counter `key` of stats/{day}, or of agencyStats/{agencyId} when `doc` is given. */
export function increment(day: string, key: string, doc = `stats/${day}`) {
  return call('commit', {
    writes: [
      {
        update: { name: `${ROOT}/${doc}`, fields: { last: { stringValue: key } } },
        updateMask: { fieldPaths: ['last'] },
        updateTransforms: [{ fieldPath: key, increment: { integerValue: '1' } }],
      },
    ],
  });
}

/** One document read as a signed-in user, or null when it does not exist. */
export async function getSigned<T>(path: string, idToken: string): Promise<T | null> {
  const res = await fetch(`${BASE}/${path}?key=${API_KEY}`, { headers: { authorization: `Bearer ${idToken}` } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore get ${path}: HTTP ${res.status}`);
  const doc = await res.json();
  return decodeFields(doc.fields ?? {}) as T;
}

/** Writes a whole document as a signed-in user, with `updatedAt` set to the server time. */
export async function setSigned(path: string, data: Record<string, Plain>, idToken: string) {
  await call(
    'commit',
    {
      writes: [
        {
          update: { name: `${ROOT}/${path}`, fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encode(v)])) },
          updateTransforms: [{ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }],
        },
      ],
    },
    15000,
    idToken,
  );
}
