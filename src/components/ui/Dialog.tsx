"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Dialog.module.css";

export type DialogRequest =
  | {
      kind: "text";
      title: string;
      initialValue: string;
      confirmLabel: string;
      resolve: (value: string | null) => void;
    }
  | {
      kind: "confirm";
      title: string;
      message: string;
      confirmLabel: string;
      danger: boolean;
      resolve: (confirmed: boolean) => void;
    };

type Props = { request: DialogRequest; onClosed: () => void };

export function Dialog({ request, onClosed }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(request.kind === "text" ? request.initialValue : "");
  const [closing, setClosing] = useState(false);
  const result = useRef<string | boolean | null>(null);
  // The dialog and its backdrop both fire animationend; answer only once.
  const finished = useRef(false);

  // showModal gives focus trapping, Escape handling and the backdrop for free.
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  /** Plays the exit animation, then reports the answer. */
  const close = (answer: string | boolean | null) => {
    if (closing) return;
    result.current = answer;
    setClosing(true);
  };

  const finishClosing = () => {
    if (!closing || finished.current) return;
    finished.current = true;
    dialogRef.current?.close();
    if (request.kind === "text") request.resolve(result.current as string | null);
    else request.resolve(result.current === true);
    onClosed();
  };

  const cancelValue = request.kind === "text" ? null : false;
  const canConfirm = request.kind === "confirm" || value.trim() !== "";

  return (
    <dialog
      ref={dialogRef}
      className={closing ? `${styles.dialog} ${styles.closing}` : styles.dialog}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault(); // Escape: animate out instead of closing instantly.
        close(cancelValue);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close(cancelValue); // click on the backdrop
      }}
      onAnimationEnd={finishClosing}
    >
      <form
        className={styles.body}
        onSubmit={(event) => {
          event.preventDefault();
          if (canConfirm) close(request.kind === "text" ? value.trim() : true);
        }}
      >
        <h2 id="dialog-title" className={styles.title}>
          {request.title}
        </h2>
        {request.kind === "text" ? (
          <input
            className={styles.input}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            autoFocus
            onFocus={(event) => event.currentTarget.select()}
          />
        ) : (
          <p className={styles.message}>{request.message}</p>
        )}
        <div className={styles.actions}>
          <button type="button" onClick={() => close(cancelValue)}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canConfirm}
            className={request.kind === "confirm" && request.danger ? styles.danger : styles.primary}
          >
            {request.confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
