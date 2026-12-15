import { I18nManager, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  sand: '#F4ECE0',
  sandDeep: '#EADDC9',
  card: '#FFFAF2',
  line: '#E5D6C0',
  lineStrong: '#D9C7AE',
  ink: '#2A1E17',
  inkSoft: '#4F4036',
  muted: '#6B5A4C',
  clay: '#9A4320', // 5.6:1 on sand — safe for text
  clayTint: '#F6E2D3',
  night: '#1E2A44',
  nightTint: '#DFE4EE',
  cream: '#FFF4DF',
  green: '#2F5A3A',
  greenTint: '#DCEADF',
  viewerBg: '#14110F',
  viewerCard: '#2E2622',
} as const;

export const fonts = {
  display: 'ReemKufi_700Bold',
  displayMedium: 'ReemKufi_500Medium',
  body: 'IBMPlexSansArabic_400Regular',
  bodyMedium: 'IBMPlexSansArabic_500Medium',
  bodySemi: 'IBMPlexSansArabic_600SemiBold',
  bodyBold: 'IBMPlexSansArabic_700Bold',
} as const;

/**
 * The app is Arabic-first. In release builds the expo-localization plugin forces RTL
 * (see app.json). Expo Go and the web preview may still run left-to-right, so rows and
 * text alignment are set explicitly to read right-to-left either way.
 */
export const isRTL = I18nManager.isRTL;
export const row: ViewStyle = { flexDirection: isRTL ? 'row' : 'row-reverse' };
export const rtlText: TextStyle = isRTL ? { writingDirection: 'rtl' } : { textAlign: 'right', writingDirection: 'rtl' };
export const alignStart: ViewStyle = { alignItems: isRTL ? 'flex-start' : 'flex-end' };
