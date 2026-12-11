"use client";

import { useState } from "react";
import { Avatar } from "@/components/account/AccountButton";
import { SignInDialog } from "@/components/account/SignInDialog";
import { useAccount } from "@/components/account/useAccount";
import type { Collaboration } from "@/components/board/useCollaboration";
import type { Peer } from "@/lib/collab/liveSession";
import { addInvite, inviteUrl, isValidEmail, removeInvite } from "@/lib/collab/room";
import { updateRoomAccess, type Room } from "@/lib/collab/roomStore";
import { CopyField } from "./CopyField";
import styles from "./ShareDialog.module.css";

/** What the editor offers for live collaboration on the open drawing. */
export interface LiveControls {
  collaboration: Collaboration;
  start: () => Promise<void>;
  /** Owner only: ends the room for everyone. */
  stop: () => Promise<void>;
  /** Guests: stop drawing together, keeping a copy here. */
  leave: () => Promise<void>;
}

export function CollaborationPanel({ live }: { live: LiveControls }) {
  const account = useAccount();
  const [signingIn, setSigningIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (failure) {
      console.error(failure);
      setError("That didn't work. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const { collaboration } = live;
  if (account.status === "loading") return null;

  return (
    <section className={styles.section}>
      <h3>Draw together, live</h3>
      {account.status === "signed-out" ? (
        <>
          <p className={styles.muted}>Sign in to invite people. Everyone sees each other&apos;s edits and cursors as they happen.</p>
          <button className={styles.primary} onClick={() => setSigningIn(true)}>
            Sign in to collaborate
          </button>
          {signingIn && <SignInDialog reason="Sign in to draw together with others." onClose={() => setSigningIn(false)} />}
        </>
      ) : collaboration.status === "off" ? (
        <>
          <p className={styles.muted}>
            Start a live session, then invite people by email or turn on the link. They need to sign in to join.
          </p>
          <button className={styles.primary} disabled={busy} onClick={() => void run(live.start)}>
            {busy ? "Starting…" : "Start live collaboration"}
          </button>
        </>
      ) : collaboration.status === "ended" ? (
        <p className={styles.muted}>This live session has ended. Your copy of the drawing stays here.</p>
      ) : collaboration.room === null ? (
        <p className={styles.muted}>Connecting…</p>
      ) : collaboration.room.ownerUid === account.account.uid ? (
        <OwnerControls room={collaboration.room} peers={collaboration.peers} busy={busy} onStop={() => void run(live.stop)} onError={setError} />
      ) : (
        <>
          <p className={styles.muted}>
            You&apos;re drawing with {collaboration.room.ownerName}. Leaving keeps a copy of the drawing here.
          </p>
          <PeerList peers={collaboration.peers} />
          <button disabled={busy} onClick={() => void run(live.leave)}>
            Leave live session
          </button>
        </>
      )}
      {error && <p className={styles.warning}>{error}</p>}
    </section>
  );
}

function OwnerControls(props: {
  room: Room;
  peers: readonly Peer[];
  busy: boolean;
  onStop: () => void;
  onError: (message: string) => void;
}) {
  const { room } = props;
  const [email, setEmail] = useState("");
  const [confirmingStop, setConfirmingStop] = useState(false);

  const save = (change: Parameters<typeof updateRoomAccess>[1]) =>
    updateRoomAccess(room.id, change).catch((failure) => {
      console.error(failure);
      props.onError("Couldn't save that change. Check your connection and try again.");
    });

  const invite = (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValidEmail(email)) {
      props.onError("That email address doesn't look right.");
      return;
    }
    void save({ allowedEmails: addInvite(room.allowedEmails, email) });
    setEmail("");
  };

  return (
    <>
      <p className={styles.muted}>
        {room.linkEnabled
          ? "Anyone who signs in with this link can join and edit."
          : "Only people you invite below can open this link, after signing in with that email."}
      </p>
      <CopyField value={inviteUrl(location.origin, room.id)} label="Copy invite link" />

      <label className={styles.toggle}>
        <input type="checkbox" checked={room.linkEnabled} onChange={(event) => void save({ linkEnabled: event.target.checked })} />
        Let anyone with the link join
      </label>

      <form className={styles.inviteForm} onSubmit={invite}>
        <input
          type="email"
          placeholder="Invite by email"
          aria-label="Email address to invite"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit">Invite</button>
      </form>
      {room.allowedEmails.length > 0 && (
        <ul className={styles.inviteList}>
          {room.allowedEmails.map((address) => (
            <li key={address}>
              <span>{address}</span>
              <button
                aria-label={`Remove ${address}`}
                onClick={() => void save({ allowedEmails: removeInvite(room.allowedEmails, address) })}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <PeerList peers={props.peers} />

      {confirmingStop ? (
        <div className={styles.confirmRow}>
          <span className={styles.muted}>Everyone else is disconnected. They keep their copies.</span>
          <button className={styles.danger} disabled={props.busy} onClick={props.onStop}>
            {props.busy ? "Stopping…" : "Stop for everyone"}
          </button>
          <button onClick={() => setConfirmingStop(false)}>Cancel</button>
        </div>
      ) : (
        <button onClick={() => setConfirmingStop(true)}>Stop live collaboration…</button>
      )}
    </>
  );
}

function PeerList({ peers }: { peers: readonly Peer[] }) {
  if (peers.length === 0) return <p className={styles.muted}>Nobody else is here right now.</p>;
  return (
    <div className={styles.peers}>
      <span className={styles.muted}>Here now:</span>
      {peers.map((peer) => (
        <span key={peer.uid} className={styles.peer} title={peer.name}>
          <Avatar name={peer.name} photoUrl={peer.photoUrl} size={22} />
          {peer.name}
        </span>
      ))}
    </div>
  );
}
