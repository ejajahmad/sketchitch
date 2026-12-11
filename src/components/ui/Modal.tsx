"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styles from "./Modal.module.css";

type Props = {
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
};

/**
 * A larger dialog for content (template picker, share options). Escape or the backdrop closes it.
 * Rendered at the end of the page, so styles of whatever opened it (a toolbar, the editor) don't leak in.
 */
export function Modal({ title, onClose, wide, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return createPortal(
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
    </dialog>,
    document.body,
  );
}
