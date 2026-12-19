import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

/**
 * OAuth client ids for "Sign in with Google" (Google Cloud console of the Firebase project
 * rouh-tassili → APIs & Services → Credentials). Empty: the button explains it is not set up yet.
 *  - web: the "Web client" Firebase creates when Google is turned on in Authentication.
 *  - android: an "Android" client for com.gotassili.app with the SHA-1 of the app's signing key.
 *  - ios: an "iOS" client for com.gotassili.app.
 */
export const GOOGLE_CLIENT = { web: '32341866173-jnq8u64g77aq6k5hitr483c9f4ipe04s.apps.googleusercontent.com', android: '32341866173-r28rmepq2s9tdnmi3r3ifmk2qmrkpgdg.apps.googleusercontent.com', ios: '' };

/** Expo Go cannot receive the Google redirect: sign-in works in the web app and in real builds. */
const inExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export const googleReady =
  Platform.OS === 'web' ? !!GOOGLE_CLIENT.web : !inExpoGo && !!GOOGLE_CLIENT.web && !!(Platform.OS === 'ios' ? GOOGLE_CLIENT.ios : GOOGLE_CLIENT.android);
