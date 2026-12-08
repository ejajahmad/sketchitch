"use client";

import { useRef, useState } from "react";
import { backupFileName, createBackup, restoreBackup } from "@/lib/backup";
import { formatUpdatedAt } from "@/lib/dashboard";
import {
  connectFolder,
  disconnectFolder,
  reconnectFolder,
  syncNow,
  type FolderSyncState,
} from "@/lib/folderSync";
import type { ImportSummary } from "@/lib/importDrawings";
import { useFolderSync } from "@/components/ui/useFolderSync";
import styles from "./Dashboard.module.css";

type Props = {
  /** Called after a restore changed what's stored here. */
  onRestored: (message: string) => void;
  onError: (message: string) => void;
};

/** Backup and folder sync controls, shown at the bottom of the dashboard sidebar. */
export function SafetyPanel({ onRestored, onError }: Props) {
  return (
    <section className={styles.safety} aria-label="Keep drawings safe">
      <div className={styles.sidebarHeading}>
        <span>Keep drawings safe</span>
      </div>
      <BackupControls onRestored={onRestored} onError={onError} />
      <SyncControls />
    </section>
  );
}

function BackupControls({ onRestored, onError }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleDownload = async () => {
    setBusy(true);
    try {
      downloadBytes(await createBackup(), backupFileName());
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const summary = await restoreBackup(new Uint8Array(await file.arrayBuffer()));
      onRestored(describeRestore(summary));
    } catch (error) {
      onError(error instanceof Error ? error.message : "Couldn't restore that backup.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.safetyGroup}>
      <button className={styles.safetyButton} onClick={() => void handleDownload()} disabled={busy}>
        Download backup
      </button>
      <button className={styles.safetyButton} onClick={() => fileInput.current?.click()} disabled={busy}>
        Restore backup…
      </button>
      <input
        ref={fileInput}
        type="file"
        accept=".zip,application/zip"
        hidden
        onChange={(event) => {
          void handleRestore(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </div>
  );
}

function SyncControls() {
  const sync = useFolderSync();
  if (sync.status === "loading") return null;

  return (
    <div className={styles.safetyGroup}>
      <span className={styles.safetyLabel}>Sync to a folder</span>
      <p className={styles.safetyStatus} aria-live="polite">
        {describeSync(sync)}
      </p>
      {sync.status === "off" && (
        <button className={styles.safetyButton} onClick={() => void connectFolder()}>
          Choose folder…
        </button>
      )}
      {sync.status === "needs-permission" && (
        <button className={styles.safetyButton} onClick={() => void reconnectFolder()}>
          Reconnect
        </button>
      )}
      {sync.status === "on" && (
        <button className={styles.safetyButton} onClick={() => void syncNow()} disabled={sync.busy}>
          {sync.busy ? "Syncing…" : "Sync now"}
        </button>
      )}
      {(sync.status === "on" || sync.status === "needs-permission") && (
        <button className={styles.safetyButton} onClick={() => void disconnectFolder()}>
          Stop syncing
        </button>
      )}
    </div>
  );
}

function describeSync(sync: FolderSyncState): string {
  switch (sync.status) {
    case "unsupported":
      return "Needs Chrome or Edge. Use backups in this browser.";
    case "off":
      return "Pick a folder (e.g. in Dropbox or iCloud Drive) to keep a copy of every drawing.";
    case "needs-permission":
      return `Click Reconnect to keep syncing with “${sync.folderName}”.`;
    default:
      if (sync.error) return sync.error;
      if (!sync.lastSyncedAt) return `Syncing with “${sync.folderName}”…`;
      return `“${sync.folderName}” · synced ${formatUpdatedAt(sync.lastSyncedAt).toLowerCase()}`;
  }
}

function describeRestore({ created, updated, skipped }: ImportSummary): string {
  const parts = [];
  if (created) parts.push(`${created} added`);
  if (updated) parts.push(`${updated} updated`);
  if (skipped) parts.push(`${skipped} already up to date`);
  return parts.length ? `Backup restored: ${parts.join(", ")}.` : "The backup had no drawings.";
}

function downloadBytes(bytes: Uint8Array, fileName: string): void {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/zip" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Give the browser a moment to start the download before freeing the data.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
