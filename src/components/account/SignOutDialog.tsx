"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { signOutOfAccount } from "@/lib/account";
import { clearDrawingsOnThisDevice } from "@/lib/scenes";
import type { SyncStatus } from "@/lib/cloud/cloudSync";
import styles from "./Account.module.css";

type Props = { syncStatus: SyncStatus; onClose: () => void };

/** Signing out asks what to do with this device's copies, since someone else may use it next. */
export function SignOutDialog({ syncStatus, onClose }: Props) {
  const [working, setWorking] = useState(false);
  // Removing is only safe once everything has reached the account.
  const canRemove = syncStatus === "synced";

  const signOut = async (removeHere: boolean) => {
    setWorking(true);
    // Signing out first stops sync, so removing the copies here can't delete them from the account.
    await signOutOfAccount();
    if (removeHere) {
      await clearDrawingsOnThisDevice();
      location.reload();
      return;
    }
    onClose();
  };

  return (
    <Modal title="Sign out" onClose={onClose}>
      <div className={styles.signOut}>
        <p>Your drawings stay in your account either way. What about the copies on this device?</p>
        <button type="button" className={styles.choice} disabled={working} onClick={() => void signOut(false)}>
          <strong>Keep them on this device</strong>
          <span>You can still open and edit them here. They&apos;re added to whichever account signs in next.</span>
        </button>
        <button
          type="button"
          className={styles.choice}
          disabled={working || !canRemove}
          onClick={() => void signOut(true)}
        >
          <strong>Remove them from this device</strong>
          <span>
            {canRemove
              ? "Good for a shared computer. Sign in again to get them back."
              : "Available once syncing has finished, so nothing is lost."}
          </span>
        </button>
      </div>
    </Modal>
  );
}
