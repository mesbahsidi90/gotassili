import AsyncStorage from '@react-native-async-storage/async-storage';

import { listMine } from '@/data/firestore';
import { hasSession, liveAuth } from '@/live/auth';

/**
 * The booking requests sent from this phone (or with this Google account), with the status the
 * agency gives them. A copy stays on the phone, without the name and number, to show offline.
 */
const KEY = 'rouh-tassili/my-requests/v1';

export type RequestStatus = 'new' | 'contacted' | 'done' | 'cancelled';
export type MyRequest = {
  id: string;
  /** who sent it: only that sign-in can read its status */
  uid: string;
  agencyId: string;
  offerId?: string;
  offerTitle?: string;
  departureId?: string;
  date?: string;
  people: number;
  status: RequestStatus;
  createdAt: string;
};

const pick = (r: MyRequest): MyRequest => ({
  id: r.id,
  uid: r.uid,
  agencyId: r.agencyId,
  offerId: r.offerId,
  offerTitle: r.offerTitle,
  departureId: r.departureId,
  date: r.date,
  people: r.people,
  status: r.status,
  createdAt: r.createdAt,
});
const newestFirst = (list: MyRequest[]) => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export async function savedRequests(): Promise<MyRequest[]> {
  try {
    const list = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]');
    return Array.isArray(list) ? newestFirst(list) : [];
  } catch {
    return [];
  }
}

const save = (list: MyRequest[]) => AsyncStorage.setItem(KEY, JSON.stringify(list)).catch(() => {});

export async function rememberRequest(r: MyRequest) {
  await save([pick(r), ...(await savedRequests())]);
}

/**
 * Reads the statuses again. Requests sent before signing in to an already known Google account
 * belong to the phone's earlier sign-in: they stay in the list, but `uid` differs from theirs.
 * Throws when offline.
 */
export async function refreshRequests(): Promise<{ list: MyRequest[]; uid: string | null }> {
  // nothing was ever sent from here: no need to create a sign-in just to look
  if (!(await hasSession())) return { list: await savedRequests(), uid: null };
  const { uid, idToken } = await liveAuth();
  const mine = (await listMine<MyRequest>('requests', uid, idToken)).map(pick);
  const others = (await savedRequests()).filter((r) => r.uid !== uid);
  const list = newestFirst([...mine, ...others]);
  await save(list);
  return { list, uid };
}

/** On signing out: the account's requests leave the phone, and come back on the next sign-in. */
export async function forgetRequests(uid: string) {
  await save((await savedRequests()).filter((r) => r.uid !== uid));
}
