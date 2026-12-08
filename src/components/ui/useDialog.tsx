"use client";

import { useState } from "react";
import { Dialog, type DialogRequest } from "./Dialog";

type TextOptions = { title: string; initialValue?: string; confirmLabel?: string };
type ConfirmOptions = { title: string; message: string; confirmLabel?: string; danger?: boolean };

/**
 * Promise-based replacements for window.prompt / window.confirm that match
 * the app's look and animate in and out. Render `dialog` somewhere in the tree.
 */
export function useDialog() {
  const [request, setRequest] = useState<DialogRequest | null>(null);

  const askText = (options: TextOptions) =>
    new Promise<string | null>((resolve) =>
      setRequest({ kind: "text", initialValue: "", confirmLabel: "Save", ...options, resolve }),
    );

  const askConfirm = (options: ConfirmOptions) =>
    new Promise<boolean>((resolve) =>
      setRequest({ kind: "confirm", confirmLabel: "OK", danger: false, ...options, resolve }),
    );

  const dialog = request ? (
    // Keyed so a new question always starts from a fresh dialog.
    <Dialog key={request.title} request={request} onClosed={() => setRequest(null)} />
  ) : null;

  return { dialog, askText, askConfirm };
}
