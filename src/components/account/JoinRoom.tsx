"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loading } from "@/components/ui/Loading";
import { readInviteHash } from "@/lib/collab/room";
import { getRoom, RoomUnavailableError } from "@/lib/collab/roomStore";
import { routes } from "@/lib/routes";
import { createScene, findSceneByRoom, isInTrash, setSceneRoom } from "@/lib/scenes";
import styles from "./FinishSignIn.module.css";
import { SignInDialog } from "./SignInDialog";
import { useAccount } from "./useAccount";

type Problem = "bad-link" | "no-access" | "failed";

const PROBLEMS: Record<Problem, string> = {
  "bad-link": "This invite link is incomplete. Ask for the link again.",
  "no-access":
    "This live drawing has ended, or you aren't invited. Ask its owner to invite the email you signed in with, or to turn on the link.",
  failed: "Couldn't open the drawing. Check your connection and try again.",
};

/** Opens an invite link: signs in if needed, then opens this person's copy of the shared drawing. */
export function JoinRoom() {
  const router = useRouter();
  const account = useAccount();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [signingIn, setSigningIn] = useState(true);
  const signedIn = account.status === "signed-in";

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    openSharedDrawing(readInviteHash(location.hash))
      .then((sceneId) => {
        if (!cancelled) router.replace(routes.drawing(sceneId));
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (!(error instanceof JoinProblem)) console.error(error);
        setProblem(error instanceof JoinProblem ? error.problem : "failed");
      });
    return () => {
      cancelled = true;
    };
  }, [signedIn, router]);

  if (account.status === "loading" || (signedIn && !problem)) return <Loading label="Joining the drawing…" />;

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1>Join a live drawing</h1>
        {problem ? (
          <>
            <p role="alert">{PROBLEMS[problem]}</p>
            <a href={routes.drawings}>Go to your drawings</a>
          </>
        ) : (
          <>
            <p>You&apos;ve been invited to draw together. Sign in to join.</p>
            <button type="button" onClick={() => setSigningIn(true)}>
              Sign in
            </button>
          </>
        )}
      </div>
      {!signedIn && signingIn && (
        <SignInDialog reason="Sign in to join the live drawing." onClose={() => setSigningIn(false)} />
      )}
    </main>
  );
}

class JoinProblem extends Error {
  constructor(readonly problem: Problem) {
    super(problem);
  }
}

/** Finds this device's copy of the room's drawing, creating an empty one the room will fill. */
async function openSharedDrawing(roomId: string | null): Promise<string> {
  if (!roomId) throw new JoinProblem("bad-link");
  const room = await getRoom(roomId).catch((error: unknown) => {
    throw error instanceof RoomUnavailableError ? new JoinProblem("no-access") : error;
  });
  const existing = await findSceneByRoom(roomId);
  // A copy in the trash can't be opened, so a fresh one is made instead.
  if (existing && !isInTrash(existing)) return existing.id;
  const scene = await createScene({ name: room.name });
  await setSceneRoom(scene.id, roomId);
  return scene.id;
}
