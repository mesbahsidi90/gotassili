import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Web config of project rouh-tassili. These values are public by design: access is
// controlled by the Firestore rules (firestore.rules) and the admins collection.
const app = initializeApp({
  apiKey: 'AIzaSyCH6TjuTW5XWIFiIuzxWgrN2P83HKqypnM',
  authDomain: 'rouh-tassili.firebaseapp.com',
  projectId: 'rouh-tassili',
  storageBucket: 'rouh-tassili.firebasestorage.app',
  messagingSenderId: '32341866173',
  appId: '1:32341866173:web:dffb4e1a2efa174adae9d4',
});

export const auth = getAuth(app);
export const db = getFirestore(app);
export const google = new GoogleAuthProvider();
google.setCustomParameters({ prompt: 'select_account' });

export const PANOS_HOST = 'https://rouh-tassili.web.app';
