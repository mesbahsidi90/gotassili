import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/** "Tassili passport": a stamp for every site whose 360 tour was opened. Stored on the phone only. */
const KEY = 'rouh-tassili/passport/v1';

type Passport = { stamps: Record<string, string>; addStamp: (siteId: string) => void; reset: () => void; mergeIn: (stamps: Record<string, string>) => void };

const PassportContext = createContext<Passport>({ stamps: {}, addStamp: () => {}, reset: () => {}, mergeIn: () => {} });

export function PassportProvider({ children }: { children: ReactNode }) {
  const [stamps, setStamps] = useState<Record<string, string>>({});

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setStamps(JSON.parse(raw)))
      .catch(() => {});
  }, []);

  const save = (next: Record<string, string>) => {
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
    return next;
  };

  const addStamp = useCallback((siteId: string) => {
    setStamps((prev) => (prev[siteId] ? prev : save({ ...prev, [siteId]: new Date().toISOString() })));
  }, []);

  const reset = useCallback(() => setStamps(save({})), []);

  /** adds the stamps saved in the visitor's account (after signing in); the earliest date wins */
  const mergeIn = useCallback((more: Record<string, string>) => {
    setStamps((prev) => {
      const add = Object.entries(more).filter(([id, at]) => typeof at === 'string' && (!prev[id] || at < prev[id]));
      return add.length ? save({ ...prev, ...Object.fromEntries(add) }) : prev;
    });
  }, []);

  const value = useMemo(() => ({ stamps, addStamp, reset, mergeIn }), [stamps, addStamp, reset, mergeIn]);
  return <PassportContext.Provider value={value}>{children}</PassportContext.Provider>;
}

export const usePassport = () => useContext(PassportContext);
