"use client";

import { useState } from "react";
import styles from "./ShareDialog.module.css";

/** A read-only field with a button that copies its value. */
export function CopyField({ value, label, multiline }: { value: string; label: string; multiline?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className={styles.copyField}>
      {multiline ? (
        <textarea readOnly value={value} rows={3} onFocus={(event) => event.currentTarget.select()} />
      ) : (
        <input readOnly value={value} onFocus={(event) => event.currentTarget.select()} />
      )}
      <button className={styles.primary} onClick={() => void copy()}>
        {copied ? "Copied" : label}
      </button>
    </div>
  );
}
