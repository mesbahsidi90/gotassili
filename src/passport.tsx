import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/** "Tassili passport": a stamp for every site whose 360 tour was opened. Stored on the phone only. */
const KEY = 'rouh-tassili/passport/v1';

type Passport = { stamps: Record<string, string>; addStamp: (siteId: string) => void; reset: () => void };

const PassportContext = createContext<Passport>({ stamps: {}, addStamp: () => {}, reset: () => {} });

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

  const value = useMemo(() => ({ stamps, addStamp, reset }), [stamps, addStamp, reset]);
  return <PassportContext.Provider value={value}>{children}</PassportContext.Provider>;
}

export const usePassport = () => useContext(PassportContext);
