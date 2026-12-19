"use client";

import { Pencil } from "lucide-react";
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
  trashCount: number;
  trashOpen: boolean;
  onOpenTrash: () => void;
  children?: React.ReactNode;
};

export function FolderList(props: Props) {
  const { folders, selected, onSelect, onCreate, onRename, onDelete, trashOpen } = props;
  const isActive = (folder: FolderFilter) => !trashOpen && selected === folder;
  return (
    <nav className={styles.sidebar} aria-label="Folders">
      <FolderButton label="All drawings" active={isActive("all")} onClick={() => onSelect("all")} />
      <FolderButton label="Not in a folder" active={isActive(null)} onClick={() => onSelect(null)} />

      <div className={styles.sidebarHeading}>
        <span>Folders</span>
        <button className={styles.iconButton} onClick={onCreate} aria-label="New folder" title="New folder">
          +
        </button>
      </div>

      {folders.map((folder) => (
        <div key={folder.id} className={styles.folderRow}>
          <FolderButton label={folder.name} active={isActive(folder.id)} onClick={() => onSelect(folder.id)} />
          <button className={styles.iconButton} onClick={() => onRename(folder)} aria-label={`Rename ${folder.name}`} title="Rename">
            <Pencil size={14} strokeWidth={2} aria-hidden="true" />
          </button>
          <button className={styles.iconButton} onClick={() => onDelete(folder)} aria-label={`Delete ${folder.name}`} title="Delete">
            ×
          </button>
        </div>
      ))}

      <div className={styles.sidebarSpacer} />
      <FolderButton
        label={props.trashCount ? `Trash (${props.trashCount})` : "Trash"}
        active={trashOpen}
        onClick={props.onOpenTrash}
      />
      {props.children}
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
