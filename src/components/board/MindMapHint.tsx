"use client";

import styles from "./Board.module.css";

/** Shown while mind-map mode is on, so the shortcuts are discoverable. */
export function MindMapHint({ onTurnOff }: { onTurnOff: () => void }) {
  return (
    <div className={styles.modeHint} role="status">
      <strong>Mind map</strong>
      <span>
        <kbd>Tab</kbd> child idea
      </span>
      <span>
        <kbd>Enter</kbd> sibling
      </span>
      <span>Double-click to edit</span>
      <button onClick={onTurnOff}>Done</button>
    </div>
  );
}
