"use client";

import { useEffect, useRef, useState } from "react";
import type { RenderedImage } from "@/lib/rendering";
import { clampSlideIndex, handleSlideKey } from "@/lib/slides";
import styles from "./Board.module.css";

type Props = {
  slides: readonly RenderedImage[];
  background: string;
  onExit: () => void;
};

export function Presenter({ slides, background, onExit }: Props) {
  const [index, setIndex] = useState(0);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const result = handleSlideKey(event.key, index, slides.length);
      if (result.type === "ignore") return;
      // Stop the editor underneath from also reacting (arrow keys would move shapes).
      event.preventDefault();
      event.stopPropagation();
      if (result.type === "exit") onExit();
      else setIndex(result.index);
    };
    // Capture phase, so presenter keys are handled before the editor sees them.
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [index, slides.length, onExit]);

  useFullscreen(container, onExit);

  const go = (nextIndex: number) => setIndex(clampSlideIndex(nextIndex, slides.length));
  const slide = slides[index];

  return (
    <div ref={container} className={styles.presenter} style={{ background }}>
      {slide && (
        // Keyed by index so each new slide plays its entrance animation.
        // eslint-disable-next-line @next/next/no-img-element
        <img key={index} className={styles.slide} src={slide.dataUrl} alt={`Slide ${index + 1}`} />
      )}
      <div className={styles.presenterControls}>
        <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide">
          ‹
        </button>
        <span>
          {index + 1} / {slides.length}
        </span>
        <button onClick={() => go(index + 1)} disabled={index === slides.length - 1} aria-label="Next slide">
          ›
        </button>
        <button onClick={onExit}>Exit</button>
      </div>
    </div>
  );
}

/** Enters fullscreen on open, and exits the presentation when the user leaves fullscreen. */
function useFullscreen(element: React.RefObject<HTMLElement | null>, onExit: () => void) {
  useEffect(() => {
    let enteredFullscreen = false;
    const onChange = () => {
      if (document.fullscreenElement) enteredFullscreen = true;
      else if (enteredFullscreen) onExit();
    };
    document.addEventListener("fullscreenchange", onChange);
    // Fullscreen can be refused (e.g. in an iframe); the overlay still works without it.
    element.current?.requestFullscreen?.().catch(() => {});
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, [element, onExit]);
}
