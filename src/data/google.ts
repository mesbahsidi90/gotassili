import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

/**
 * OAuth client ids for "Sign in with Google" (Google Cloud console of the Firebase project
 * rouh-tassili → APIs & Services → Credentials). Empty: the button explains it is not set up yet.
 *  - web: the "Web client" Firebase creates when Google is turned on in Authentication.
 *  - android: an "Android" client for com.gotassili.app with the SHA-1 of the app's signing key.
 *  - ios: an "iOS" client for com.gotassili.app.
 */
export const GOOGLE_CLIENT = { web: '', android: '', ios: '' };

/** Expo Go cannot receive the Google redirect: sign-in works in the web app and in real builds. */
const inExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export const googleReady =
  Platform.OS === 'web' ? !!GOOGLE_CLIENT.web : !inExpoGo && !!GOOGLE_CLIENT.web && !!(Platform.OS === 'ios' ? GOOGLE_CLIENT.ios : GOOGLE_CLIENT.android);
