"use client";

import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { BinaryFiles, ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { downloadBlob } from "@/lib/download";
import { getImageFileIds } from "@/lib/sceneState";
import { buildShareUrl, embedCode, LONG_LINK, MAX_LINK, type SharedDrawing } from "@/lib/shareLink";
import { buildViewerHtml } from "@/lib/viewerHtml";
import styles from "./ShareDialog.module.css";

type Props = { api: ExcalidrawImperativeAPI; name: string; onClose: () => void };

/** Share without a server: a link holding the drawing, embed code, or a standalone .html file. */
export function ShareDialog({ api, name, onClose }: Props) {
  const [drawing] = useState(() => currentDrawing(api, name));
  const [link] = useState(() => buildShareUrl(location.origin, drawing));
  const [embedLink] = useState(() => buildShareUrl(location.origin, drawing, { embed: true }));
  const tooLong = link.length > MAX_LINK;
  const isLocal = /^(localhost|127\.|\[::1\])/.test(location.hostname);

  return (
    <Modal title="Share" onClose={onClose}>
      <section className={styles.section}>
        <h3>Link with the drawing inside</h3>
        <p className={styles.muted}>
          Anyone with this link can view a read-only copy. The drawing is packed into the link itself, so nothing is
          uploaded. Later edits aren&apos;t included; share a new link after changing it.
        </p>
        {tooLong ? (
          <p className={styles.warning}>This drawing is too big for a link (usually because of images). Use the .html file below.</p>
        ) : (
          <>
            <CopyField value={link} label="Copy link" />
            <p className={styles.muted}>
              {formatSize(link.length)}
              {link.length > LONG_LINK && " · long links can get cut off in some chat apps and emails"}
            </p>
          </>
        )}
        {isLocal && (
          <p className={styles.warning}>
            You&apos;re running the app on this computer, so the link only opens here. Links work for others once the app
            is hosted.
          </p>
        )}
      </section>

      {!tooLong && (
        <section className={styles.section}>
          <h3>Embed in a blog or docs</h3>
          <p className={styles.muted}>Paste this where your site accepts HTML. Readers can pan and zoom.</p>
          <CopyField value={embedCode(embedLink, name)} label="Copy code" multiline />
        </section>
      )}

      <section className={styles.section}>
        <h3>Single-file viewer</h3>
        <p className={styles.muted}>
          One .html file that opens in any browser, even offline, with pan and zoom. Good for email attachments.
        </p>
        <DownloadViewerButton drawing={drawing} />
      </section>
    </Modal>
  );
}

function CopyField({ value, label, multiline }: { value: string; label: string; multiline?: boolean }) {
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

function DownloadViewerButton({ drawing }: { drawing: SharedDrawing }) {
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      const { exportToSvg } = await import("@excalidraw/excalidraw");
      const svg = await exportToSvg({
        elements: drawing.elements,
        files: drawing.files,
        appState: { exportBackground: true, viewBackgroundColor: drawing.background },
        exportPadding: 32,
      });
      const html = buildViewerHtml({ title: drawing.name, svg: svg.outerHTML, background: drawing.background });
      downloadBlob(new Blob([html], { type: "text/html" }), `${drawing.name}.html`);
    } finally {
      setBusy(false);
    }
  };
  return (
    <button onClick={() => void download()} disabled={busy}>
      {busy ? "Preparing…" : "Download .html viewer"}
    </button>
  );
}

function currentDrawing(api: ExcalidrawImperativeAPI, name: string): SharedDrawing {
  const elements = api.getSceneElements() as readonly ExcalidrawElement[];
  const allFiles = api.getFiles();
  // Only the images this drawing uses.
  const files: BinaryFiles = {};
  for (const id of getImageFileIds(elements)) if (allFiles[id]) files[id] = allFiles[id];
  return { name, elements, files, background: api.getAppState().viewBackgroundColor };
}

function formatSize(characters: number): string {
  return characters < 1000 ? `${characters} characters` : `${Math.round(characters / 100) / 10}k characters`;
}
