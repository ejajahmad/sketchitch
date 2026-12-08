"use client";

import { useState } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import styles from "./Board.module.css";

type Props = {
  name: string;
  onRename: (name: string) => void;
  onPresent: () => void;
};

export function TopBar({ name, onRename, onPresent }: Props) {
  const [draft, setDraft] = useState(name);

  const commit = () => {
    if (draft.trim() && draft !== name) onRename(draft);
    else setDraft(name);
  };

  return (
    <div className={styles.topBar}>
      <input
        className={styles.nameInput}
        aria-label="Drawing name"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
          if (event.key === "Escape") {
            setDraft(name);
            event.currentTarget.blur();
          }
        }}
      />
      <ThemeToggle />
      <button className={styles.presentButton} onClick={onPresent} title="Present frames as slides">
        Present
      </button>
    </div>
  );
}
