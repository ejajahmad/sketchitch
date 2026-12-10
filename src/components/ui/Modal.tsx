"use client";

import { useEffect, useRef } from "react";
import styles from "./Modal.module.css";

type Props = {
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
};

/** A larger dialog for content (template picker, share options). Escape or the backdrop closes it. */
export function Modal({ title, onClose, wide, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={wide ? `${styles.modal} ${styles.wide}` : styles.modal}
      aria-labelledby="modal-title"
      // Keep editor shortcuts (e.g. arrow keys) from reacting while typing in here.
      onKeyDown={(event) => event.stopPropagation()}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <header className={styles.header}>
        <h2 id="modal-title">{title}</h2>
        <button className={styles.close} onClick={onClose} aria-label="Close">
          ×
        </button>
      </header>
      <div className={styles.body}>{children}</div>
    </dialog>
  );
}
