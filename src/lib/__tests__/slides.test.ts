import type { ExcalidrawFrameElement } from "@excalidraw/excalidraw/element/types";
import { describe, expect, it } from "vitest";
import { clampSlideIndex, fitInside, getSlideTitle, getSlides, handleSlideKey } from "../slides";
import { element } from "./fixtures";

describe("getSlides", () => {
  it("keeps live frames in scene order and skips everything else", () => {
    const first = element({ type: "frame", id: "f1" });
    const deleted = element({ type: "frame", id: "f2", isDeleted: true });
    const shape = element({ type: "rectangle", id: "r1" });
    const second = element({ type: "frame", id: "f3" });
    expect(getSlides([first, deleted, shape, second]).map((f) => f.id)).toEqual(["f1", "f3"]);
  });

  it("returns an empty list when there are no frames", () => {
    expect(getSlides([element({ type: "ellipse" })])).toEqual([]);
  });
});

describe("getSlideTitle", () => {
  const frame = (name: string | null) => element({ type: "frame", name }) as ExcalidrawFrameElement;

  it("uses the frame name", () => {
    expect(getSlideTitle(frame("Intro"), 0)).toBe("Intro");
  });

  it("falls back to a numbered title for unnamed or blank frames", () => {
    expect(getSlideTitle(frame(null), 2)).toBe("Slide 3");
    expect(getSlideTitle(frame("   "), 0)).toBe("Slide 1");
  });
});

describe("fitInside", () => {
  const page = { width: 160, height: 90 };

  it("fits a wide image to the page width and centers it vertically", () => {
    expect(fitInside({ width: 320, height: 90 }, page)).toEqual({ x: 0, y: 22.5, width: 160, height: 45 });
  });

  it("fits a tall image to the page height and centers it horizontally", () => {
    expect(fitInside({ width: 90, height: 180 }, page)).toEqual({ x: 57.5, y: 0, width: 45, height: 90 });
  });

  it("scales small images up to fill the page", () => {
    expect(fitInside({ width: 16, height: 9 }, page)).toEqual({ x: 0, y: 0, width: 160, height: 90 });
  });

  it("returns an empty box for an empty image", () => {
    expect(fitInside({ width: 0, height: 10 }, page)).toEqual({ x: 0, y: 0, width: 0, height: 0 });
  });
});

describe("clampSlideIndex", () => {
  it("keeps the index within the slides", () => {
    expect(clampSlideIndex(-1, 3)).toBe(0);
    expect(clampSlideIndex(1, 3)).toBe(1);
    expect(clampSlideIndex(5, 3)).toBe(2);
  });

  it("returns 0 when there are no slides", () => {
    expect(clampSlideIndex(4, 0)).toBe(0);
  });
});

describe("handleSlideKey", () => {
  it.each(["ArrowRight", "ArrowDown", "PageDown", " "])("%s goes to the next slide", (key) => {
    expect(handleSlideKey(key, 0, 3)).toEqual({ type: "go", index: 1 });
  });

  it.each(["ArrowLeft", "ArrowUp", "PageUp"])("%s goes to the previous slide", (key) => {
    expect(handleSlideKey(key, 2, 3)).toEqual({ type: "go", index: 1 });
  });

  it("stays on the last slide when going forward from it", () => {
    expect(handleSlideKey("ArrowRight", 2, 3)).toEqual({ type: "go", index: 2 });
  });

  it("stays on the first slide when going back from it", () => {
    expect(handleSlideKey("ArrowLeft", 0, 3)).toEqual({ type: "go", index: 0 });
  });

  it("jumps to the first and last slides", () => {
    expect(handleSlideKey("Home", 2, 3)).toEqual({ type: "go", index: 0 });
    expect(handleSlideKey("End", 0, 3)).toEqual({ type: "go", index: 2 });
  });

  it("exits on Escape and ignores other keys", () => {
    expect(handleSlideKey("Escape", 1, 3)).toEqual({ type: "exit" });
    expect(handleSlideKey("a", 1, 3)).toEqual({ type: "ignore" });
  });
});
