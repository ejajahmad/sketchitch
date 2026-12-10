// When each slide shows in an exported GIF or video, and how far through a
// transition to the next slide we are. Pure, so it's easy to test.
import type { Transition } from "./presentation";

export type TimelineOptions = { holdMs: number; transitionMs: number };
export const DEFAULT_TIMING: TimelineOptions = { holdMs: 2500, transitionMs: 500 };

/** One moment of the movie: slide `index`, blending into `next` by `progress` (0–1). */
export type MovieFrame = { index: number; next: number | null; progress: number };

/** Total length: every slide is held, and each change takes the transition time. */
export function movieDuration(slideCount: number, transition: Transition, timing = DEFAULT_TIMING): number {
  if (slideCount === 0) return 0;
  return slideCount * timing.holdMs + (slideCount - 1) * transitionTime(transition, timing);
}

export function frameAt(time: number, slideCount: number, transition: Transition, timing = DEFAULT_TIMING): MovieFrame {
  const change = transitionTime(transition, timing);
  const step = timing.holdMs + change;
  const index = Math.min(Math.floor(Math.max(0, time) / step), slideCount - 1);
  const intoStep = time - index * step;
  if (index === slideCount - 1 || intoStep < timing.holdMs) return { index, next: null, progress: 0 };
  return { index, next: index + 1, progress: Math.min(1, (intoStep - timing.holdMs) / change) };
}

export type GifFrame = MovieFrame & { delay: number };

/** GIF frames: one long frame per slide, plus a few short in-between frames for each transition. */
export function gifFrames(slideCount: number, transition: Transition, timing = DEFAULT_TIMING, steps = 6): GifFrame[] {
  const frames: GifFrame[] = [];
  const change = transitionTime(transition, timing);
  for (let index = 0; index < slideCount; index++) {
    frames.push({ index, next: null, progress: 0, delay: timing.holdMs });
    if (index === slideCount - 1 || change === 0) continue;
    for (let s = 1; s <= steps; s++) {
      frames.push({ index, next: index + 1, progress: s / (steps + 1), delay: Math.round(change / steps) });
    }
  }
  return frames;
}

function transitionTime(transition: Transition, timing: TimelineOptions): number {
  return transition === "none" ? 0 : timing.transitionMs;
}
