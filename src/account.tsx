import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { getSigned, setSigned } from '@/data/firestore';
import { useFavorites } from '@/favorites';
import { liveAuth, signInWithGoogle, signOut as endSession, type Profile } from '@/live/auth';
import { forgetRequests } from '@/my-requests';
import { usePassport } from '@/passport';

/**
 * The visitor's account. Without it everything stays on the phone; signed in with Google, the
 * favorites and passport stamps are kept in users/{uid} too (only that account can read it),
 * so they come back on another phone.
 */
const KEY = 'rouh-tassili/account/v1';

type Saved = { favorites?: string[]; stamps?: Record<string, string> };
type Account = {
  user: Profile | null;
  busy: boolean;
  error: string | null;
  signIn: (googleIdToken: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AccountContext = createContext<Account>({ user: null, busy: false, error: null, signIn: async () => {}, signOut: async () => {} });

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // the account's saved copy is read before anything is written over it
  const [pulled, setPulled] = useState<string | null>(null);
  const { favorites, mergeIn: addFavorites } = useFavorites();
  const { stamps, mergeIn: addStamps } = usePassport();

  const pull = useCallback(
    async (uid: string) => {
      try {
        const { idToken } = await liveAuth();
        const saved = await getSigned<Saved>(`users/${uid}`, idToken);
        if (Array.isArray(saved?.favorites)) addFavorites(saved.favorites);
        if (saved?.stamps && typeof saved.stamps === 'object') addStamps(saved.stamps);
      } catch {
        // offline: try again next time the app opens
      }
      setPulled(uid);
    },
    [addFavorites, addStamps],
  );

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const p = JSON.parse(raw) as Profile;
        setUser(p);
        return pull(p.uid);
      })
      .catch(() => {});
  }, [pull]);

  // keep the account's copy up to date, a moment after each change
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!user || pulled !== user.uid) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      liveAuth()
        .then(({ idToken }) => setSigned(`users/${user.uid}`, { favorites, stamps, name: user.name.slice(0, 80) }, idToken))
        .catch(() => {});
    }, 1500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [user, pulled, favorites, stamps]);

  const signIn = useCallback(
    async (googleIdToken: string) => {
      setBusy(true);
      setError(null);
      try {
        const p = await signInWithGoogle(googleIdToken);
        await AsyncStorage.setItem(KEY, JSON.stringify(p));
        setUser(p);
        await pull(p.uid);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
      setBusy(false);
    },
    [pull],
  );

  const signOut = useCallback(async () => {
    if (user) await forgetRequests(user.uid);
    await endSession();
    await AsyncStorage.removeItem(KEY).catch(() => {});
    setUser(null);
    setPulled(null);
  }, [user]);

  const value = useMemo(() => ({ user, busy, error, signIn, signOut }), [user, busy, error, signIn, signOut]);
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export const useAccount = () => useContext(AccountContext);
