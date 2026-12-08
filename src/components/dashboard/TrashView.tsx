"use client";

import { daysLeftInTrash, sortTrash, TRASH_RETENTION_DAYS } from "@/lib/trash";
import type { SceneMeta } from "@/lib/types";
import styles from "./Dashboard.module.css";

type Props = {
  scenes: readonly SceneMeta[];
  now: number;
  onRestore: (scene: SceneMeta) => void;
  onDeleteForever: (scene: SceneMeta) => void;
  onEmpty: () => void;
};

export function TrashView({ scenes, now, onRestore, onDeleteForever, onEmpty }: Props) {
  return (
    <>
      <div className={styles.viewHeader}>
        <div>
          <h2>Trash</h2>
          <p className={styles.muted}>
            Drawings here are deleted for good after {TRASH_RETENTION_DAYS} days.
          </p>
        </div>
        {scenes.length > 0 && (
          <button className={styles.danger} onClick={onEmpty}>
            Empty trash
          </button>
        )}
      </div>

      {scenes.length === 0 ? (
        <p className={styles.emptyState}>The trash is empty.</p>
      ) : (
        <div className={styles.grid}>
          {sortTrash(scenes).map((scene, index) => (
            <TrashCard
              key={scene.id}
              scene={scene}
              index={index}
              daysLeft={daysLeftInTrash(scene.deletedAt ?? now, now)}
              onRestore={onRestore}
              onDeleteForever={onDeleteForever}
            />
          ))}
        </div>
      )}
    </>
  );
}

type CardProps = {
  scene: SceneMeta;
  index: number;
  daysLeft: number;
  onRestore: (scene: SceneMeta) => void;
  onDeleteForever: (scene: SceneMeta) => void;
};

function TrashCard({ scene, index, daysLeft, onRestore, onDeleteForever }: CardProps) {
  return (
    <article className={`${styles.card} ${styles.trashed}`} style={{ "--stagger": Math.min(index, 12) } as React.CSSProperties}>
      <div className={styles.preview}>
        {scene.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={scene.thumbnail} alt="" />
        ) : (
          <span className={styles.emptyPreview}>Empty</span>
        )}
      </div>
      <div className={styles.cardBody}>
        <span className={styles.cardTitle}>{scene.name}</span>
        <span className={styles.muted}>{formatDaysLeft(daysLeft)}</span>
      </div>
      <div className={styles.cardActions}>
        <button onClick={() => onRestore(scene)}>Restore</button>
        <button className={styles.danger} onClick={() => onDeleteForever(scene)}>
          Delete forever
        </button>
      </div>
    </article>
  );
}

function formatDaysLeft(days: number): string {
  if (days <= 0) return "Deleted for good today";
  return days === 1 ? "1 day left" : `${days} days left`;
}
