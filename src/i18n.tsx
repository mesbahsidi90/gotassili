import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nManager, type TextStyle, type ViewStyle } from 'react-native';

/** App languages. Arabic reads right-to-left, French and English left-to-right. */
export type Lang = 'ar' | 'fr' | 'en';
export const LANGS: Lang[] = ['ar', 'fr', 'en'];
/**
 * A text in every app language. Content written in the dashboard before English existed may
 * lack `en` at runtime: t() then falls back to French.
 */
export type L = Record<Lang, string>;

const KEY = 'rouh-tassili/settings/v1';

type Stored = { lang: Lang; onboarded: boolean };

type I18n = Stored & {
  ready: boolean;
  setLang: (lang: Lang) => void;
  finishOnboarding: () => void;
  t: (text: L) => string;
  rtl: boolean;
  /** a row that starts on the reading side */
  row: ViewStyle;
  /** children aligned to the reading side */
  start: ViewStyle;
  /** text aligned to the reading side */
  text: TextStyle;
};

/**
 * Native layout stays left-to-right (app.json: supportsRTL false), so the direction is
 * applied here from the chosen language and can change without restarting the app.
 */
function direction(rtl: boolean) {
  // On web I18nManager.isRTL is undefined (only getConstants exists), so compare with === true.
  const flip = rtl !== (I18nManager.isRTL === true);
  return {
    row: { flexDirection: flip ? 'row-reverse' : 'row' } as ViewStyle,
    start: { alignItems: flip ? 'flex-end' : 'flex-start' } as ViewStyle,
    text: { textAlign: flip ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' } as TextStyle,
  };
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Stored>({ lang: 'ar', onboarded: false });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = { lang: 'ar' as Lang, onboarded: false, ...JSON.parse(raw) };
        setState(LANGS.includes(saved.lang) ? saved : { ...saved, lang: 'ar' });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const update = useCallback((patch: Partial<Stored>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo<I18n>(() => {
    const rtl = state.lang === 'ar';
    return {
      ...state,
      ready,
      setLang: (lang) => update({ lang }),
      finishOnboarding: () => update({ onboarded: true }),
      t: (text) => text[state.lang] || text.fr || text.ar,
      rtl,
      ...direction(rtl),
    };
  }, [state, ready, update]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
