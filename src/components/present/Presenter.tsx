"use client";

import { useEffect, useRef, useState } from "react";
import { loadTransition, saveTransition, TRANSITIONS, type PresentedSlide, type Transition } from "@/lib/presentation";
import { routes } from "@/lib/routes";
import { clampSlideIndex, handleSlideKey } from "@/lib/slides";
import { DrawingOverlay, type PresenterTool } from "./DrawingOverlay";
import styles from "./Presenter.module.css";
import { usePresenterChannel } from "./usePresenterChannel";

type Props = {
  slides: readonly PresentedSlide[];
  background: string;
  startIndex?: number;
  onExit: () => void;
};

const TOOL_KEYS: Record<string, PresenterTool> = { l: "laser", d: "pen" };

export function Presenter({ slides, background, startIndex = 0, onExit }: Props) {
  const [index, setIndex] = useState(() => clampSlideIndex(startIndex, slides.length));
  const [direction, setDirection] = useState<1 | -1>(1);
  const [transition, setTransition] = useState<Transition>(() => loadTransition());
  const [tool, setTool] = useState<PresenterTool>("none");
  const [clearCount, setClearCount] = useState(0);
  const container = useRef<HTMLDivElement>(null);

  const go = (next: number) => {
    const target = clampSlideIndex(next, slides.length);
    setDirection(target >= index ? 1 : -1);
    setIndex(target);
  };

  usePresenterChannel(slides, index, go);
  useFullscreen(container);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (TOOL_KEYS[key] || key === "c") {
        stop(event);
        if (key === "c") setClearCount((count) => count + 1);
        else setTool((current) => (current === TOOL_KEYS[key] ? "none" : TOOL_KEYS[key]));
        return;
      }
      // Escape first puts the laser or pen away, then ends the presentation.
      if (event.key === "Escape" && tool !== "none") {
        stop(event);
        setTool("none");
        return;
      }
      const result = handleSlideKey(event.key, index, slides.length);
      if (result.type === "ignore") return;
      stop(event);
      if (result.type === "exit") onExit();
      else go(result.index);
    };
    // Capture phase, so presenter keys are handled before the editor underneath sees them.
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  });

  const chooseTransition = (next: Transition) => {
    setTransition(next);
    saveTransition(next);
  };

  const slide = slides[index];

  return (
    <div ref={container} className={styles.presenter} style={{ background }}>
      {slide && (
        // Keyed so each new slide plays its entrance transition.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={index}
          className={styles.slide}
          data-transition={transition}
          data-direction={direction === 1 ? "forward" : "back"}
          src={slide.image.dataUrl}
          alt={slide.title}
        />
      )}
      <DrawingOverlay tool={tool} slideIndex={index} clearCount={clearCount} />

      <div className={styles.controls}>
        <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide">
          ‹
        </button>
        <span className={styles.counter}>
          {index + 1} / {slides.length}
        </span>
        <button onClick={() => go(index + 1)} disabled={index === slides.length - 1} aria-label="Next slide">
          ›
        </button>
        <span className={styles.divider} />
        <ToolButton label="Laser (L)" active={tool === "laser"} onClick={() => setTool(tool === "laser" ? "none" : "laser")}>
          Laser
        </ToolButton>
        <ToolButton label="Pen (D)" active={tool === "pen"} onClick={() => setTool(tool === "pen" ? "none" : "pen")}>
          Pen
        </ToolButton>
        <button onClick={() => setClearCount((count) => count + 1)} title="Clear drawings (C)">
          Clear
        </button>
        <span className={styles.divider} />
        <select
          aria-label="Slide transition"
          value={transition}
          onChange={(event) => chooseTransition(event.target.value as Transition)}
        >
          {TRANSITIONS.map((name) => (
            <option key={name} value={name}>
              {name === "none" ? "No transition" : `${name[0].toUpperCase()}${name.slice(1)}`}
            </option>
          ))}
        </select>
        <button onClick={openPresenterView} title="Notes, timer and next slide in a second window">
          Presenter view
        </button>
        <button onClick={onExit}>Exit</button>
      </div>
    </div>
  );
}

function ToolButton(props: { label: string; active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button className={props.active ? styles.toolActive : undefined} aria-pressed={props.active} title={props.label} onClick={props.onClick}>
      {props.children}
    </button>
  );
}

function stop(event: KeyboardEvent) {
  // Stop the editor underneath from also reacting (arrow keys would move shapes).
  event.preventDefault();
  event.stopPropagation();
}

function openPresenterView() {
  window.open(routes.presenter, "sketchitch-presenter", "popup,width=1100,height=720");
}

/**
 * Goes fullscreen while presenting. Leaving fullscreen (e.g. to look at the
 * presenter view) keeps the presentation open; Esc or Exit ends it.
 */
function useFullscreen(element: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    // Fullscreen can be refused (e.g. in an iframe); the overlay still works without it.
    element.current?.requestFullscreen?.().catch(() => {});
    return () => {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, [element]);
}
