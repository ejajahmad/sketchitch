// Browser-only: who is signed in. Signing in is optional; without it the app
// works as before and nothing leaves the device.
import type { User } from "firebase/auth";
import { loadAuth } from "./firebase/client";
import { routes } from "./routes";

export interface Account {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  name: string;
  photoUrl: string | null;
}

/** "loading" until Firebase has said whether someone is signed in. */
export type AccountState = { status: "loading" } | { status: "signed-out" } | { status: "signed-in"; account: Account };

const LOADING: AccountState = { status: "loading" };
const SIGNED_OUT: AccountState = { status: "signed-out" };

let state: AccountState = LOADING;
const listeners = new Set<() => void>();
let started = false;

function setState(next: AccountState): void {
  state = next;
  for (const listener of listeners) listener();
}

export function toAccount(user: Pick<User, "uid" | "email" | "emailVerified" | "displayName" | "photoURL">): Account {
  return {
    uid: user.uid,
    email: user.email,
    emailVerified: user.emailVerified,
    name: displayName(user.displayName, user.email),
    photoUrl: user.photoURL,
  };
}

/** A name to show: the profile name, else the part of the email before "@". */
export function displayName(profileName: string | null, email: string | null): string {
  if (profileName?.trim()) return profileName.trim();
  if (email) return email.split("@")[0];
  return "Someone";
}

/** Starts listening to Firebase on first use, so pages that never ask don't load it. */
function start(): void {
  if (started) return;
  started = true;
  Promise.all([loadAuth(), import("firebase/auth")])
    .then(([auth, { onAuthStateChanged }]) => {
      onAuthStateChanged(auth, (user) => setState(user ? { status: "signed-in", account: toAccount(user) } : SIGNED_OUT));
    })
    .catch((error) => {
      console.error("Couldn't load sign-in", error);
      setState(SIGNED_OUT);
    });
}

export function subscribeToAccount(listener: () => void): () => void {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAccountState(): AccountState {
  return state;
}

export function getServerAccountState(): AccountState {
  return LOADING;
}

export async function signInWithGoogle(): Promise<void> {
  const [auth, { GoogleAuthProvider, signInWithPopup }] = await Promise.all([loadAuth(), import("firebase/auth")]);
  await signInWithPopup(auth, new GoogleAuthProvider());
}

// The address is kept until the link is opened, so the user needn't type it
// again on the same device.
const PENDING_EMAIL_KEY = "sketchitch-signin-email";

export async function sendEmailSignInLink(email: string): Promise<void> {
  const [auth, { sendSignInLinkToEmail }] = await Promise.all([loadAuth(), import("firebase/auth")]);
  await sendSignInLinkToEmail(auth, email, {
    url: `${location.origin}${routes.signInFinish}?next=${encodeURIComponent(location.pathname + location.hash)}`,
    handleCodeInApp: true,
  });
  localStorage.setItem(PENDING_EMAIL_KEY, email);
}

export async function isEmailSignInLink(url: string): Promise<boolean> {
  const [auth, { isSignInWithEmailLink }] = await Promise.all([loadAuth(), import("firebase/auth")]);
  return isSignInWithEmailLink(auth, url);
}

export function pendingSignInEmail(): string | null {
  return localStorage.getItem(PENDING_EMAIL_KEY);
}

export async function finishEmailSignIn(email: string, url: string): Promise<void> {
  const [auth, { signInWithEmailLink }] = await Promise.all([loadAuth(), import("firebase/auth")]);
  await signInWithEmailLink(auth, email, url);
  localStorage.removeItem(PENDING_EMAIL_KEY);
}

export async function signOutOfAccount(): Promise<void> {
  const [auth, { signOut }] = await Promise.all([loadAuth(), import("firebase/auth")]);
  await signOut(auth);
}

/** Only same-site paths, so a crafted link can't send people elsewhere after signing in. */
export function safeNextPath(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return routes.drawings;
  return next;
}

/** Turns Firebase's error codes into a sentence people can act on. */
export function friendlyAuthError(error: unknown): string {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Sign-in was cancelled.";
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.";
    case "auth/invalid-email":
      return "That email address doesn't look right.";
    case "auth/invalid-action-code":
    case "auth/expired-action-code":
      return "This sign-in link has expired or was already used. Ask for a new one.";
    case "auth/unauthorized-domain":
      return "Sign-in isn't set up for this address yet.";
    case "auth/network-request-failed":
      return "You seem to be offline. Check your connection and try again.";
    default:
      return "Couldn't sign you in. Please try again.";
  }
}
