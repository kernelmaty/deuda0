import { FirebaseApp, FirebaseOptions, getApps, initializeApp } from "firebase/app";
import { Auth, getAuth, signInAnonymously, User as FirebaseUser } from "firebase/auth";
import { Firestore, getFirestore } from "firebase/firestore";

const firebaseConfig: FirebaseOptions = {
  ...(process.env.EXPO_PUBLIC_FIREBASE_API_KEY ? { apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY } : {}),
  ...(process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ? { authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN } : {}),
  ...(process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ? { projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID } : {}),
  ...(process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ? { storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET } : {}),
  ...(process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
    ? { messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID }
    : {}),
  ...(process.env.EXPO_PUBLIC_FIREBASE_APP_ID ? { appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID } : {})
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId
);

export const firebaseApp: FirebaseApp | undefined = isFirebaseConfigured
  ? getApps()[0] ?? initializeApp(firebaseConfig)
  : undefined;

export const auth: Auth | undefined = firebaseApp ? getAuth(firebaseApp) : undefined;
export const db: Firestore | undefined = firebaseApp ? getFirestore(firebaseApp) : undefined;

export async function getOrCreateAnonymousUser(): Promise<FirebaseUser | undefined> {
  if (!auth) return undefined;
  if (auth.currentUser) return auth.currentUser;

  const credential = await signInAnonymously(auth);
  return credential.user;
}

