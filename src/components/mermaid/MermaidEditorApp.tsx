"use client";

// Before the editor package loads, so its fonts come from this site (see the file).
import "@/lib/excalidrawAssets";
import { Check, Download, ExternalLink, ImageDown, Link2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { downloadBlob } from "@/lib/download";
import { saveFiles } from "@/lib/files";
import { extractMermaid, friendlyMermaidError, isEditableDiagram, type MermaidExample } from "@/lib/mermaid";
import { mermaidHash, readMermaidHash } from "@/lib/mermaidLink";
import { routes } from "@/lib/routes";
import { createScene } from "@/lib/scenes";
import { diagramPreview, mermaidToElements, type ConvertedDiagram } from "./mermaidToElements";
import styles from "./MermaidEditor.module.css";

type View = "classic" | "hand-drawn";

type Result =
  | { status: "empty" }
  | { status: "working" }
  | { status: "ready"; svg: string; diagram?: ConvertedDiagram }
  | { status: "error"; message: string };

/** Waits for typing to pause before re-drawing, so the preview doesn't flicker. */
const PREVIEW_DELAY_MS = 350;

export interface MermaidEditorProps {
  examples: readonly MermaidExample[];
  initialExampleId: string;
}

/** Public Mermaid editor: code on the left, a live preview on the right. */
export function MermaidEditorApp({ examples, initialExampleId }: MermaidEditorProps) {
  const router = useRouter();
  const initialExample = examples.find((example) => example.id === initialExampleId) ?? examples[0];
  // A shared link carries its code in the hash; otherwise start from the page's example.
  const [code, setCode] = useState(() => readMermaidHash(location.hash) ?? initialExample.code);
  const [view, setView] = useState<View>(() => (isEditableDiagram(initialExample.code) ? "hand-drawn" : "classic"));
  const [copied, setCopied] = useState(false);
  const [opening, setOpening] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const result = useRendered(code, view);

  const mermaid = extractMermaid(code) ?? code.trim();
  const ready = result.status === "ready";

  const downloadSvg = async () => {
    if (result.status !== "ready") return;
    // The downloaded file carries its own font, so it looks the same anywhere.
    const svg = result.diagram ? await diagramPreview(result.diagram, { inlineFonts: true }) : result.svg;
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), "diagram.svg");
  };

  const downloadPng = async () => {
    if (result.status !== "ready") return;
    setActionError(null);
    try {
      const blob = result.diagram ? await handDrawnPng(result.diagram) : await svgToPng(result.svg);
      downloadBlob(blob, "diagram.png");
    } catch {
      setActionError("Couldn't make a PNG of this diagram. Try SVG instead.");
    }
  };

  const copyLink = async () => {
    const url = `${location.origin}${location.pathname}${mermaidHash(code)}`;
    history.replaceState(null, "", url);
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openOnCanvas = async () => {
    setOpening(true);
    setActionError(null);
    try {
      const diagram = await mermaidToElements(mermaid);
      await saveFiles(diagram.files);
      // Mermaid's own coordinates can sit far off screen; start where templates do.
      const elements = moveTopLeftTo(diagram.elements, { x: 40, y: 100 });
      const scene = await createScene({ name: "Mermaid diagram", content: { elements, appState: {} } });
      router.push(routes.drawing(scene.id));
    } catch (error) {
      setActionError(friendlyMermaidError(error));
      setOpening(false);
    }
  };

  return (
    <section className={styles.editor} aria-label="Mermaid editor">
      <div className={styles.toolbar}>
        <div className={styles.examples} role="group" aria-label="Examples">
          <span className={styles.label}>Examples:</span>
          {examples.map((example) => (
            <button
              key={example.id}
              type="button"
              className={styles.chip}
              aria-pressed={code === example.code}
              onClick={() => setCode(example.code)}
            >
              {example.name}
            </button>
          ))}
        </div>
        <div className={styles.views} role="group" aria-label="Preview style">
          <button type="button" className={styles.chip} aria-pressed={view === "classic"} onClick={() => setView("classic")}>
            Classic
          </button>
          <button
            type="button"
            className={styles.chip}
            aria-pressed={view === "hand-drawn"}
            onClick={() => setView("hand-drawn")}
          >
            Hand-drawn
          </button>
        </div>
      </div>

      <div className={styles.panes}>
        <label className={styles.pane}>
          <span className={styles.paneLabel}>Mermaid code</span>
          <textarea
            className={styles.code}
            value={code}
            spellCheck={false}
            onChange={(event) => setCode(event.target.value)}
          />
        </label>
        <div className={styles.pane}>
          <span className={styles.paneLabel}>Preview</span>
          <Preview result={result} />
        </div>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.action} disabled={!ready} onClick={() => void downloadSvg()}>
          <Download size={16} aria-hidden="true" /> SVG
        </button>
        <button type="button" className={styles.action} disabled={!ready} onClick={() => void downloadPng()}>
          <ImageDown size={16} aria-hidden="true" /> PNG
        </button>
        <button type="button" className={styles.action} disabled={mermaid === ""} onClick={() => void copyLink()}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
          {copied ? "Link copied" : "Copy link"}
        </button>
        <button
          type="button"
          className={`${styles.action} ${styles.primary}`}
          disabled={!ready || opening}
          onClick={() => void openOnCanvas()}
        >
          <ExternalLink size={16} aria-hidden="true" /> {opening ? "Opening…" : "Edit on canvas"}
        </button>
        <p className={styles.note} role={actionError ? "alert" : undefined}>
          {actionError ??
            (mermaid !== "" && !isEditableDiagram(mermaid)
              ? "On the canvas this diagram type is added as a picture."
              : "On the canvas it becomes hand-drawn shapes you can move and edit.")}
        </p>
      </div>
    </section>
  );
}

function Preview({ result }: { result: Result }) {
  if (result.status === "ready") {
    return (
      <div
        className={styles.preview}
        // Drawn in this browser by Mermaid (strict mode, which sanitises labels) or the editor.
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

/** Renders the code after a short pause, ignoring results for code that has since changed. */
function useRendered(code: string, view: View): Result {
  const [result, setResult] = useState<Result>({ status: "working" });
  const renderCount = useRef(0);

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
        if (view === "hand-drawn") {
          const diagram = await mermaidToElements(mermaid);
          if (diagram.elements.length === 0) throw new Error("No diagram type detected");
          const svg = await diagramPreview(diagram);
          if (current) setResult({ status: "ready", svg, diagram });
        } else {
          renderCount.current += 1;
          const svg = await renderClassic(mermaid, `mermaid-editor-${renderCount.current}`);
          if (current) setResult({ status: "ready", svg });
        }
      } catch (error) {
        if (current) setResult({ status: "error", message: friendlyMermaidError(error) });
      }
    }, PREVIEW_DELAY_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [code, view]);

  return result;
}

/** Mermaid's own rendering. Strict mode sanitises labels; plain SVG text (no HTML labels) keeps PNG export working. */
async function renderClassic(code: string, id: string): Promise<string> {
  const mermaid = (await import("mermaid")).default;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    suppressErrorRendering: true,
    htmlLabels: false,
    flowchart: { htmlLabels: false },
    theme: "default",
  });
  const { svg } = await mermaid.render(id, code);
  return svg;
}

async function handDrawnPng(diagram: ConvertedDiagram): Promise<Blob> {
  const { exportToBlob } = await import("@excalidraw/excalidraw");
  return exportToBlob({
    elements: diagram.elements,
    files: diagram.files,
    mimeType: "image/png",
    exportPadding: 16,
    appState: { exportBackground: true, viewBackgroundColor: "#ffffff", exportScale: 2 },
  });
}

/** Draws an SVG onto a white canvas at twice its size. */
async function svgToPng(svg: string): Promise<Blob> {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const root = doc.documentElement;
  const viewBox = root.getAttribute("viewBox")?.split(/[\s,]+/).map(Number);
  const width = viewBox?.[2] || 800;
  const height = viewBox?.[3] || 600;
  root.setAttribute("width", String(width));
  root.setAttribute("height", String(height));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root)], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = 2;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG failed"))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

function moveTopLeftTo<T extends { x: number; y: number }>(elements: readonly T[], target: { x: number; y: number }): T[] {
  if (elements.length === 0) return [];
  const dx = target.x - Math.min(...elements.map((element) => element.x));
  const dy = target.y - Math.min(...elements.map((element) => element.y));
  return elements.map((element) => ({ ...element, x: element.x + dx, y: element.y + dy }));
}
