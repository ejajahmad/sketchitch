// Shared pieces of presenting: slide data, transitions, the presenter-view
// messages and small helpers. No browser APIs at import time.
import type { RenderedImage } from "./rendering";

export type PresentedSlide = { image: RenderedImage; title: string; notes: string };

export const TRANSITIONS = ["none", "fade", "slide", "zoom"] as const;
export type Transition = (typeof TRANSITIONS)[number];

const TRANSITION_KEY = "sketchitch-slide-transition";

export function isTransition(value: unknown): value is Transition {
  return typeof value === "string" && (TRANSITIONS as readonly string[]).includes(value);
}

export function loadTransition(storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): Transition {
  const saved = storage?.getItem(TRANSITION_KEY);
  return isTransition(saved) ? saved : "fade";
}

export function saveTransition(transition: Transition, storage: Pick<Storage, "setItem"> = localStorage): void {
  storage.setItem(TRANSITION_KEY, transition);
}

/** "4:05", or "1:02:09" past an hour. */
export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

// ---------- Laser pointer ----------

export const LASER_LIFETIME_MS = 600;
export type TrailPoint = { x: number; y: number; time: number };

/** Keeps only recent points; older points fade out and are dropped. */
export function liveTrail(points: readonly TrailPoint[], now: number, lifetime = LASER_LIFETIME_MS): TrailPoint[] {
  return points.filter((point) => now - point.time < lifetime);
}

export function trailOpacity(point: TrailPoint, now: number, lifetime = LASER_LIFETIME_MS): number {
  return Math.max(0, 1 - (now - point.time) / lifetime);
}

// ---------- Presenter view (second window) ----------

export const PRESENTER_CHANNEL = "sketchitch-presenter";

export type PresenterDeck = {
  slides: { dataUrl: string; title: string; notes: string }[];
  index: number;
  startedAt: number;
};

/** Messages between the presentation and the presenter-view window. */
export type PresenterMessage =
  | { type: "hello" } // presenter view opened and wants the deck
  | { type: "deck"; deck: PresenterDeck }
  | { type: "index"; index: number } // the presentation moved
  | { type: "go"; index: number } // the presenter view asks to move
  | { type: "end" };

export function isPresenterMessage(value: unknown): value is PresenterMessage {
  return typeof value === "object" && value !== null && typeof (value as { type?: unknown }).type === "string";
}
