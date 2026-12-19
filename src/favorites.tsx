import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/** Sites the visitor marked with a heart, to find them again. Stored on the phone only. */
const KEY = 'rouh-tassili/favorites/v1';

type Favorites = { favorites: string[]; isFavorite: (siteId: string) => boolean; toggle: (siteId: string) => void; mergeIn: (ids: string[]) => void };

const FavoritesContext = createContext<Favorites>({ favorites: [], isFavorite: () => false, toggle: () => {}, mergeIn: () => {} });

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setFavorites(JSON.parse(raw)))
      .catch(() => {});
  }, []);

  const toggle = useCallback((siteId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(siteId) ? prev.filter((x) => x !== siteId) : [...prev, siteId];
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  /** adds the favorites saved in the visitor's account (after signing in) */
  const mergeIn = useCallback((ids: string[]) => {
    setFavorites((prev) => {
      const next = [...new Set([...prev, ...ids.filter((x) => typeof x === 'string')])];
      if (next.length === prev.length) return prev;
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(() => ({ favorites, isFavorite: (id: string) => favorites.includes(id), toggle, mergeIn }), [favorites, toggle, mergeIn]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export const useFavorites = () => useContext(FavoritesContext);
