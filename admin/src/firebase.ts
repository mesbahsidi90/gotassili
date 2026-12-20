import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';

/** `npm run dev:emu`: the dashboard on the local Firebase emulators, with test data only. */
const EMU = import.meta.env.MODE === 'emulator';

// Web config of project rouh-tassili. These values are public by design: access is
// controlled by the Firestore rules (firestore.rules) and the admins collection.
const app = initializeApp({
  apiKey: 'AIzaSyCH6TjuTW5XWIFiIuzxWgrN2P83HKqypnM',
  authDomain: 'rouh-tassili.firebaseapp.com',
  projectId: EMU ? 'demo-gotassili' : 'rouh-tassili',
  storageBucket: 'rouh-tassili.firebasestorage.app',
  messagingSenderId: '32341866173',
  appId: '1:32341866173:web:dffb4e1a2efa174adae9d4',
});

export const auth = getAuth(app);
export const db = getFirestore(app);
export const google = new GoogleAuthProvider();
/** Cloud Functions (the writing assistant), in Belgium, the closest region to Algeria. */
export const functions = getFunctions(app, 'europe-west1');
if (EMU) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectFunctionsEmulator(functions, '127.0.0.1', 5001);
  // signs in as any test e-mail without a popup: the auth emulator accepts unsigned tokens
  (window as unknown as { emuSignIn: (email: string) => Promise<unknown> }).emuSignIn = (email) =>
    signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true })));
}
google.setCustomParameters({ prompt: 'select_account' });

export const PANOS_HOST = 'https://go-tassili.web.app';
/** Where customers open a shared quote (/q/<id>); the local hosting emulator in emulator mode. */
export const SITE = EMU ? 'http://127.0.0.1:5000' : 'https://go-tassili.web.app';
