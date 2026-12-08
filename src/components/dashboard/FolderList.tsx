"use client";

import type { FolderFilter } from "@/lib/dashboard";
import type { Folder } from "@/lib/types";
import styles from "./Dashboard.module.css";

type Props = {
  folders: readonly Folder[];
  selected: FolderFilter;
  onSelect: (folder: FolderFilter) => void;
  onCreate: () => void;
  onRename: (folder: Folder) => void;
  onDelete: (folder: Folder) => void;
};

export function FolderList({ folders, selected, onSelect, onCreate, onRename, onDelete }: Props) {
  return (
    <nav className={styles.sidebar} aria-label="Folders">
      <FolderButton label="All drawings" active={selected === "all"} onClick={() => onSelect("all")} />
      <FolderButton label="Not in a folder" active={selected === null} onClick={() => onSelect(null)} />

      <div className={styles.sidebarHeading}>
        <span>Folders</span>
        <button className={styles.iconButton} onClick={onCreate} aria-label="New folder" title="New folder">
          +
        </button>
      </div>

      {folders.map((folder) => (
        <div key={folder.id} className={styles.folderRow}>
          <FolderButton label={folder.name} active={selected === folder.id} onClick={() => onSelect(folder.id)} />
          <button className={styles.iconButton} onClick={() => onRename(folder)} aria-label={`Rename ${folder.name}`} title="Rename">
            ✎
          </button>
          <button className={styles.iconButton} onClick={() => onDelete(folder)} aria-label={`Delete ${folder.name}`} title="Delete">
            ×
          </button>
        </div>
      ))}
    </nav>
  );
}

function FolderButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button className={active ? `${styles.folderButton} ${styles.active}` : styles.folderButton} onClick={onClick}>
      {label}
    </button>
  );
}
