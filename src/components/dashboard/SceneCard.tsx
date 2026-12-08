"use client";

import Link from "next/link";
import { formatUpdatedAt } from "@/lib/dashboard";
import { routes } from "@/lib/routes";
import type { Folder, FolderId, SceneMeta } from "@/lib/types";
import styles from "./Dashboard.module.css";

type Props = {
  scene: SceneMeta;
  /** Position in the grid, used to stagger the entrance animation. */
  index: number;
  folders: readonly Folder[];
  onRename: (scene: SceneMeta) => void;
  onDuplicate: (scene: SceneMeta) => void;
  onMove: (scene: SceneMeta, folderId: FolderId | null) => void;
  onDelete: (scene: SceneMeta) => void;
};

const NO_FOLDER = "";

export function SceneCard({ scene, index, folders, onRename, onDuplicate, onMove, onDelete }: Props) {
  return (
    <article className={styles.card} style={{ "--stagger": Math.min(index, 12) } as React.CSSProperties}>
      <Link href={routes.drawing(scene.id)} className={styles.preview} aria-label={`Open ${scene.name}`}>
        {scene.thumbnail ? (
          // Data-URL thumbnails don't benefit from next/image optimization.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={scene.thumbnail} alt="" />
        ) : (
          <span className={styles.emptyPreview}>Empty</span>
        )}
      </Link>
      <div className={styles.cardBody}>
        <Link href={routes.drawing(scene.id)} className={styles.cardTitle}>
          {scene.name}
        </Link>
        <span className={styles.muted}>{formatUpdatedAt(scene.updatedAt)}</span>
      </div>
      <div className={styles.cardActions}>
        <button onClick={() => onRename(scene)}>Rename</button>
        <button onClick={() => onDuplicate(scene)}>Duplicate</button>
        <select
          aria-label="Move to folder"
          value={scene.folderId ?? NO_FOLDER}
          onChange={(event) => onMove(scene, event.target.value || null)}
        >
          <option value={NO_FOLDER}>No folder</option>
          {folders.map((folder) => (
            <option key={folder.id} value={folder.id}>
              {folder.name}
            </option>
          ))}
        </select>
        <button className={styles.danger} onClick={() => onDelete(scene)}>
          Delete
        </button>
      </div>
    </article>
  );
}
