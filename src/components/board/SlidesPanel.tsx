"use client";

import type { ExcalidrawElement, ExcalidrawFrameElement } from "@excalidraw/excalidraw/element/types";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { useEffect, useRef, useState } from "react";
import { renderSlide } from "@/lib/rendering";
import { getSlideNotes, getSlides, getSlideTitle, moveSlide } from "@/lib/slides";
import { setSlideNotes, setSlideOrder } from "./canvasActions";
import panel from "./SidePanel.module.css";
import styles from "./SlidesPanel.module.css";

type Props = {
  api: ExcalidrawImperativeAPI;
  onPresent: (startIndex: number) => void;
  onClose: () => void;
};

export function SlidesPanel({ api, onPresent, onClose }: Props) {
  const slides = useSlides(api);
  const previews = useSlidePreviews(api, slides);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  useCloseOnEscape(onClose);

  const reorder = (from: number, to: number) => setSlideOrder(api, moveSlide(slides.map((s) => s.id), from, to));

  const focusSlide = (frame: ExcalidrawFrameElement) => {
    setActiveId(frame.id);
    api.scrollToContent(frame, { fitToViewport: true, viewportZoomFactor: 0.85, animate: true });
  };

  return (
    <aside className={panel.panel} aria-label="Slides">
      <header className={panel.header}>
        <h2>Slides</h2>
        <button className={panel.close} onClick={onClose} aria-label="Close slides">
          ×
        </button>
      </header>
      <p className={panel.hint}>Every frame is a slide. Drag to reorder; click one to add speaker notes.</p>
      {slides.length === 0 && <p className={panel.empty}>No slides yet. Press F and draw a frame to make one.</p>}

      <ol className={panel.list}>
        {slides.map((frame, index) => (
          <li
            key={frame.id}
            className={[
              styles.slide,
              frame.id === activeId ? styles.active : "",
              dropAt === index && dragFrom !== index ? styles.dropTarget : "",
            ].join(" ")}
            style={{ "--stagger": Math.min(index, 10) } as React.CSSProperties}
            draggable
            onDragStart={(event) => {
              setDragFrom(index);
              event.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDropAt(index);
            }}
            onDragEnd={() => {
              setDragFrom(null);
              setDropAt(null);
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (dragFrom !== null) reorder(dragFrom, index);
              setDragFrom(null);
              setDropAt(null);
            }}
          >
            <button className={styles.slideButton} onClick={() => focusSlide(frame)}>
              <span className={styles.number}>{index + 1}</span>
              <span className={styles.preview}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {previews[frame.id] ? <img src={previews[frame.id]} alt="" /> : null}
              </span>
              <span className={styles.title}>{getSlideTitle(frame, index)}</span>
            </button>
            <div className={styles.actions}>
              <button onClick={() => reorder(index, index - 1)} disabled={index === 0} aria-label="Move slide up" title="Move up">
                ↑
              </button>
              <button
                onClick={() => reorder(index, index + 1)}
                disabled={index === slides.length - 1}
                aria-label="Move slide down"
                title="Move down"
              >
                ↓
              </button>
              <button onClick={() => onPresent(index)} aria-label="Present from this slide" title="Present from here">
                ▶
              </button>
            </div>
            {frame.id === activeId && <NotesEditor key={frame.id} api={api} frame={frame} />}
          </li>
        ))}
      </ol>
    </aside>
  );
}

/** Speaker notes, saved when you pause typing or leave the box. */
function NotesEditor({ api, frame }: { api: ExcalidrawImperativeAPI; frame: ExcalidrawFrameElement }) {
  const [notes, setNotes] = useState(getSlideNotes(frame));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = (value: string) => {
    if (timer.current) clearTimeout(timer.current);
    setSlideNotes(api, frame.id, value);
  };

  return (
    <textarea
      className={styles.notes}
      placeholder="Speaker notes (only you see these while presenting)"
      value={notes}
      autoFocus
      // Typing here must not trigger editor shortcuts.
      onKeyDown={(event) => event.stopPropagation()}
      onChange={(event) => {
        const value = event.target.value;
        setNotes(value);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => save(value), 600);
      }}
      onBlur={() => save(notes)}
    />
  );
}

/** The current slides, kept up to date as frames are added, renamed or reordered. */
function useSlides(api: ExcalidrawImperativeAPI): ExcalidrawFrameElement[] {
  const [slides, setSlides] = useState(() => getSlides(api.getSceneElements() as readonly ExcalidrawElement[]));
  useEffect(() => {
    let signature = slideSignature(slides);
    return api.onChange((elements) => {
      const next = getSlides(elements as readonly ExcalidrawElement[]);
      const nextSignature = slideSignature(next);
      if (nextSignature === signature) return;
      signature = nextSignature;
      setSlides(next);
    });
    // Subscribe once; the signature tracks changes from here on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);
  return slides;
}

function slideSignature(slides: readonly ExcalidrawFrameElement[]): string {
  return slides.map((s) => `${s.id}:${s.name ?? ""}:${s.customData?.notes ?? ""}`).join("|");
}

/** Small previews, rendered one at a time in the background. */
function useSlidePreviews(api: ExcalidrawImperativeAPI, slides: readonly ExcalidrawFrameElement[]): Record<string, string> {
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const ids = slides.map((s) => s.id).join(",");
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const input = {
        elements: api.getSceneElements() as readonly ExcalidrawElement[],
        files: api.getFiles(),
        background: api.getAppState().viewBackgroundColor,
      };
      for (const frame of slides) {
        const image = await renderSlide(input, frame).catch(() => null);
        if (cancelled) return;
        if (image) setPreviews((current) => ({ ...current, [frame.id]: image.dataUrl }));
      }
    })();
    return () => {
      cancelled = true;
    };
    // Re-render previews only when the set of slides changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, ids]);
  return previews;
}

function useCloseOnEscape(onClose: () => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || (event.target as HTMLElement)?.tagName === "TEXTAREA") return;
      event.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [onClose]);
}
