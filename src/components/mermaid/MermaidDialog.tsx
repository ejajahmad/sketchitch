"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { MERMAID_EXAMPLES, extractMermaid, friendlyMermaidError, isEditableDiagram } from "@/lib/mermaid";
import { diagramPreview, mermaidToElements, type ConvertedDiagram } from "./mermaidToElements";
import styles from "./MermaidDialog.module.css";

type Props = {
  /** Code to start with, e.g. from a paste that couldn't be converted. */
  initialCode?: string;
  onInsert: (diagram: ConvertedDiagram) => void;
  onClose: () => void;
};

type Result =
  | { status: "empty" }
  | { status: "working" }
  | { status: "ready"; diagram: ConvertedDiagram; svg: string }
  | { status: "error"; message: string };

/** Waits for typing to pause before re-drawing, so the preview doesn't flicker. */
const PREVIEW_DELAY_MS = 350;

export function MermaidDialog({ initialCode, onInsert, onClose }: Props) {
  const [code, setCode] = useState(initialCode ?? MERMAID_EXAMPLES[0].code);
  const result = useDiagram(code);

  const insert = () => {
    if (result.status === "ready") onInsert(result.diagram);
  };

  return (
    <Modal title="Diagram from Mermaid" onClose={onClose} wide>
      <div className={styles.examples} role="group" aria-label="Examples">
        <span className={styles.examplesLabel}>Start from:</span>
        {MERMAID_EXAMPLES.map((example) => (
          <button
            key={example.id}
            type="button"
            className={styles.example}
            aria-pressed={code === example.code}
            onClick={() => setCode(example.code)}
          >
            {example.name}
          </button>
        ))}
      </div>

      <div className={styles.panes}>
        <label className={styles.pane}>
          <span className={styles.paneLabel}>Mermaid code</span>
          <textarea
            className={styles.code}
            value={code}
            spellCheck={false}
            autoFocus
            onChange={(event) => setCode(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                insert();
              }
            }}
          />
        </label>
        <div className={styles.pane}>
          <span className={styles.paneLabel}>Preview</span>
          <Preview result={result} />
        </div>
      </div>

      <footer className={styles.footer}>
        <p className={styles.note}>
          {code.trim() !== "" && !isEditableDiagram(code)
            ? "This diagram type is added as a picture. Flowcharts, sequence and class diagrams become shapes you can edit."
            : "Flowcharts, sequence and class diagrams become shapes you can edit. Tip: you can also paste Mermaid straight onto the canvas."}
        </p>
        <button type="button" className={styles.insert} disabled={result.status !== "ready"} onClick={insert}>
          Insert <kbd>{isMac() ? "⌘" : "Ctrl"} ↵</kbd>
        </button>
      </footer>
    </Modal>
  );
}

function Preview({ result }: { result: Result }) {
  if (result.status === "ready") {
    return (
      <div
        className={styles.preview}
        // The SVG is generated locally from the user's own diagram.
        dangerouslySetInnerHTML={{ __html: result.svg }}
      />
    );
  }
  const message =
    result.status === "error"
      ? result.message
      : result.status === "working"
        ? "Drawing…"
        : "Type or paste Mermaid code to see it here.";
  return (
    <div className={styles.preview} role={result.status === "error" ? "alert" : undefined}>
      <p className={result.status === "error" ? styles.error : styles.hint}>{message}</p>
    </div>
  );
}

/** Converts the code after a short pause, ignoring results for code that has since changed. */
function useDiagram(code: string): Result {
  const [result, setResult] = useState<Result>({ status: "working" });

  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const mermaid = extractMermaid(code) ?? code.trim();
      if (mermaid === "") {
        if (current) setResult({ status: "empty" });
        return;
      }
      if (current) setResult({ status: "working" });
      try {
        const diagram = await mermaidToElements(mermaid);
        if (diagram.elements.length === 0) throw new Error("No diagram type detected");
        const svg = await diagramPreview(diagram);
        if (current) setResult({ status: "ready", diagram, svg });
      } catch (error) {
        if (current) setResult({ status: "error", message: friendlyMermaidError(error) });
      }
    }, PREVIEW_DELAY_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [code]);

  return result;
}

function isMac(): boolean {
  return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
}
