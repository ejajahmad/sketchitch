"use client";

import { useEffect, useState } from "react";
import { formatUpdatedAt } from "@/lib/dashboard";
import { listSnapshots, SNAPSHOT_INTERVAL_MS } from "@/lib/history";
import type { Snapshot } from "@/lib/types";
import styles from "./HistoryPanel.module.css";

type Props = {
  sceneId: string;
  onRestore: (snapshot: Snapshot) => void;
  onClose: () => void;
};

const INTERVAL_MINUTES = SNAPSHOT_INTERVAL_MS / 60_000;

export function HistoryPanel({ sceneId, onRestore, onClose }: Props) {
  const [snapshots, setSnapshots] = useState<Snapshot[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    listSnapshots(sceneId).then((list) => {
      if (!cancelled) setSnapshots(list);
    });
    return () => {
      cancelled = true;
    };
  }, [sceneId]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", closeOnEscape, { capture: true });
    return () => window.removeEventListener("keydown", closeOnEscape, { capture: true });
  }, [onClose]);

  return (
    <aside className={styles.panel} aria-label="Version history">
      <header className={styles.header}>
        <h2>Version history</h2>
        <button className={styles.close} onClick={onClose} aria-label="Close version history">
          ×
        </button>
      </header>
      <p className={styles.hint}>
        A version is saved automatically every {INTERVAL_MINUTES} minutes while you edit.
      </p>

      {snapshots?.length === 0 && (
        <p className={styles.empty}>No earlier versions yet. Keep drawing and they&apos;ll appear here.</p>
      )}

      <ol className={styles.list}>
        {snapshots?.map((snapshot, index) => (
          <li
            key={snapshot.id}
            className={styles.item}
            style={{ "--stagger": Math.min(index, 10) } as React.CSSProperties}
          >
            <div className={styles.preview}>
              {snapshot.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={snapshot.thumbnail} alt="" />
              ) : (
                <span>No preview</span>
              )}
            </div>
            <div className={styles.meta}>
              <span title={new Date(snapshot.createdAt).toLocaleString()}>
                {formatUpdatedAt(snapshot.createdAt)}
              </span>
              <span className={styles.count}>{countShapes(snapshot)} shapes</span>
            </div>
            <button onClick={() => onRestore(snapshot)}>Restore</button>
          </li>
        ))}
      </ol>
    </aside>
  );
}

function countShapes(snapshot: Snapshot): number {
  return snapshot.elements.filter((element) => !element.isDeleted).length;
}
