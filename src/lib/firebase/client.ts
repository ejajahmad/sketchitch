// Browser-only: Firebase services, loaded on first use. People who never
// sign in don't download the auth or database code.
import type { FirebaseApp } from "firebase/app";
import type { Auth } from "firebase/auth";
import type { Firestore } from "firebase/firestore";
import { FIREBASE_CONFIG } from "./config";

let appPromise: Promise<FirebaseApp> | null = null;
let authPromise: Promise<Auth> | null = null;
let firestorePromise: Promise<Firestore> | null = null;

export function loadFirebaseApp(): Promise<FirebaseApp> {
  appPromise ??= import("firebase/app").then(({ getApps, initializeApp }) => getApps()[0] ?? initializeApp(FIREBASE_CONFIG));
  return appPromise;
}

export function loadAuth(): Promise<Auth> {
  authPromise ??= Promise.all([loadFirebaseApp(), import("firebase/auth")]).then(([app, { getAuth }]) => getAuth(app));
  return authPromise;
}

export function loadFirestore(): Promise<Firestore> {
  firestorePromise ??= Promise.all([loadFirebaseApp(), import("firebase/firestore")]).then(([app, { getFirestore }]) =>
    getFirestore(app),
  );
  return firestorePromise;
}

/** Starts Firebase Analytics where the browser supports it. */
export async function startAnalytics(): Promise<void> {
  const [app, { getAnalytics, isSupported }] = await Promise.all([loadFirebaseApp(), import("firebase/analytics")]);
  if (await isSupported()) getAnalytics(app);
}
