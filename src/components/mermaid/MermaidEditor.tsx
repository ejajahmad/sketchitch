"use client";

import dynamic from "next/dynamic";
import type { MermaidEditorProps } from "./MermaidEditorApp";
import styles from "./MermaidEditor.module.css";

// Browser-only: it reads code from the link's "#" part and draws with browser APIs.
const MermaidEditorApp = dynamic(() => import("./MermaidEditorApp").then((module) => module.MermaidEditorApp), {
  ssr: false,
  loading: () => null,
});

/** The editor, with the starting code shown as plain text until it loads. */
export function MermaidEditor(props: MermaidEditorProps) {
  return (
    <div className={styles.slot}>
      <MermaidEditorApp {...props} />
      <noscript>
        <pre className={styles.fallback}>
          {(props.examples.find((example) => example.id === props.initialExampleId) ?? props.examples[0]).code}
        </pre>
      </noscript>
    </div>
  );
}
