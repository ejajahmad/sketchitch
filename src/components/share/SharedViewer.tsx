"use client";

import "@/lib/excalidrawAssets";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { APP_NAME } from "@/lib/config";
import { saveFiles } from "@/lib/files";
import { routes } from "@/lib/routes";
import { createScene } from "@/lib/scenes";
import { readShareHash, type SharedDrawing } from "@/lib/shareLink";
import { getTheme, subscribeToTheme, type Theme } from "@/lib/theme";
import styles from "./SharedViewer.module.css";

/** Read-only view of a drawing carried in the link. Also used inside embeds (?embed=1). */
export function SharedViewer() {
  const hash = useSyncExternalStore(subscribeToHash, () => location.hash, () => "");
  const [embed] = useState(() => new URLSearchParams(location.search).has("embed"));
  const appTheme = useSyncExternalStore(subscribeToTheme, getTheme, () => "light" as Theme);
  const drawing = readShareHash(hash);

  if (!drawing) {
    return (
      <p className={styles.message}>
        This link doesn&apos;t contain a drawing, or it was cut off when it was copied.{" "}
        {!embed && <Link href={routes.home}>Go to {APP_NAME}</Link>}
      </p>
    );
  }

  return (
    <div className={styles.page}>
      {embed ? (
        <a className={styles.embedLink} href={`${routes.view}${hash}`} target="_blank" rel="noopener">
          Made with {APP_NAME} ↗
        </a>
      ) : (
        <>
          <ViewerHeader drawing={drawing} />
          <Link href={routes.home} className={styles.embedLink}>
            Made with {APP_NAME} · Make your own
          </Link>
        </>
      )}
      <div className={styles.canvas}>
        <Excalidraw
          key={hash}
          viewModeEnabled
          aiEnabled={false}
          theme={embed ? "light" : appTheme}
          initialData={{
            elements: drawing.elements,
            files: drawing.files,
            appState: { viewBackgroundColor: drawing.background, name: drawing.name },
            scrollToContent: true,
          }}
        />
      </div>
    </div>
  );
}

function ViewerHeader({ drawing }: { drawing: SharedDrawing }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const saveCopy = async () => {
    setSaving(true);
    await saveFiles(drawing.files);
    const scene = await createScene({
      name: drawing.name,
      content: { elements: drawing.elements, appState: { viewBackgroundColor: drawing.background } },
    });
    router.push(routes.drawing(scene.id));
  };

  return (
    <header className={styles.header}>
      <Link href={routes.home} className={styles.logo}>
        {APP_NAME}
      </Link>
      <span className={styles.title}>{drawing.name}</span>
      <span className={styles.badge}>View only</span>
      <button className={styles.primary} onClick={() => void saveCopy()} disabled={saving}>
        {saving ? "Saving…" : "Save a copy to edit"}
      </button>
    </header>
  );
}

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}
