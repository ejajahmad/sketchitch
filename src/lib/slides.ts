import type {
  ExcalidrawElement,
  ExcalidrawFrameElement,
} from "@excalidraw/excalidraw/element/types";

/**
 * Frames become slides. Their order is set in the slides panel (kept in each
 * frame's customData). Frames without a saved position (never reordered, or
 * added since) come after the rest, in the order they were made.
 */
export function getSlides(elements: readonly ExcalidrawElement[]): ExcalidrawFrameElement[] {
  const frames = elements.filter(
    (element): element is ExcalidrawFrameElement => element.type === "frame" && !element.isDeleted,
  );
  const position = new Map(frames.map((frame, index) => [frame.id, index]));
  const orderOf = (frame: ExcalidrawFrameElement) => {
    const order = frame.customData?.slideOrder;
    return typeof order === "number" ? order : Infinity;
  };
  return [...frames].sort((a, b) => orderOf(a) - orderOf(b) || position.get(a.id)! - position.get(b.id)!);
}

/** Moves one slide to a new position; returns slide ids in the new order. */
export function moveSlide(ids: readonly string[], from: number, to: number): string[] {
  if (from === to || from < 0 || from >= ids.length) return [...ids];
  const next = [...ids];
  const [moved] = next.splice(from, 1);
  next.splice(clampSlideIndex(to, ids.length), 0, moved);
  return next;
}

export function getSlideNotes(frame: ExcalidrawFrameElement): string {
  const notes = frame.customData?.notes;
  return typeof notes === "string" ? notes : "";
}

export function getSlideTitle(frame: ExcalidrawFrameElement, index: number): string {
  return frame.name?.trim() || `Slide ${index + 1}`;
}

export type Rect = { x: number; y: number; width: number; height: number };

/** Scales an image to fit inside a page, keeping its aspect ratio, centered. */
export function fitInside(
  image: { width: number; height: number },
  page: { width: number; height: number },
): Rect {
  if (image.width <= 0 || image.height <= 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }
  const scale = Math.min(page.width / image.width, page.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  return { x: (page.width - width) / 2, y: (page.height - height) / 2, width, height };
}

/** Clamps a slide index so navigation can't go past the first or last slide. */
export function clampSlideIndex(index: number, slideCount: number): number {
  if (slideCount === 0) return 0;
  return Math.min(Math.max(index, 0), slideCount - 1);
}

export type SlideKeyResult = { type: "go"; index: number } | { type: "exit" } | { type: "ignore" };

/** Maps a key press in presenter mode to what should happen next. */
export function handleSlideKey(key: string, index: number, slideCount: number): SlideKeyResult {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
    case "PageDown":
    case " ":
      return { type: "go", index: clampSlideIndex(index + 1, slideCount) };
    case "ArrowLeft":
    case "ArrowUp":
    case "PageUp":
      return { type: "go", index: clampSlideIndex(index - 1, slideCount) };
    case "Home":
      return { type: "go", index: 0 };
    case "End":
      return { type: "go", index: clampSlideIndex(slideCount - 1, slideCount) };
    case "Escape":
      return { type: "exit" };
    default:
      return { type: "ignore" };
  }
}
