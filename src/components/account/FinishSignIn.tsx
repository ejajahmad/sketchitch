"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loading } from "@/components/ui/Loading";
import { finishEmailSignIn, friendlyAuthError, isEmailSignInLink, pendingSignInEmail, safeNextPath } from "@/lib/account";
import { isValidEmail, normalizeEmail } from "@/lib/collab/room";
import { routes } from "@/lib/routes";
import styles from "./FinishSignIn.module.css";

type State = { kind: "checking" } | { kind: "ask-email" } | { kind: "working" } | { kind: "failed"; message: string };

/** Completes sign-in from an emailed link, then returns to where the person started. */
export function FinishSignIn() {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "checking" });
  const [email, setEmail] = useState("");

  const finish = async (address: string) => {
    setState({ kind: "working" });
    try {
      await finishEmailSignIn(address, location.href);
      const next = new URLSearchParams(location.search).get("next");
      router.replace(safeNextPath(next));
    } catch (error) {
      setState({ kind: "failed", message: friendlyAuthError(error) });
    }
  };

  useEffect(() => {
    void (async () => {
      if (!(await isEmailSignInLink(location.href))) {
        setState({ kind: "failed", message: "This isn't a valid sign-in link. Ask for a new one." });
        return;
      }
      // Opened on another device: we need the address again to make sure it's really them.
      const saved = pendingSignInEmail();
      if (saved) await finish(saved);
      else setState({ kind: "ask-email" });
    })();
    // Runs once, when the link is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state.kind === "checking" || state.kind === "working") return <Loading label="Signing you in…" />;

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1>Sign in</h1>
        {state.kind === "ask-email" ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (isValidEmail(email)) void finish(normalizeEmail(email));
            }}
          >
            <p>You opened the link on a different device. Confirm your email address to finish signing in.</p>
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-label="Email address"
              autoFocus
            />
            <button type="submit">Finish signing in</button>
          </form>
        ) : (
          <>
            <p role="alert">{state.message}</p>
            <a href={routes.drawings}>Go to your drawings</a>
          </>
        )}
      </div>
    </main>
  );
}
