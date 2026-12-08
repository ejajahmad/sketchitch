import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState } from "@excalidraw/excalidraw/types";
import type { SavedAppState } from "./types";

export function pickSavedAppState(appState: Partial<AppState>): SavedAppState {
  const { viewBackgroundColor, gridSize, gridModeEnabled, scrollX, scrollY, zoom } = appState;
  const picked: SavedAppState = { viewBackgroundColor, gridSize, gridModeEnabled, scrollX, scrollY, zoom };
  // Drop undefined keys so they don't override editor defaults on restore.
  return Object.fromEntries(
    Object.entries(picked).filter(([, value]) => value !== undefined),
  ) as SavedAppState;
}

/** Ids of images still visible in the drawing (deleted ones are skipped). */
export function getImageFileIds(elements: readonly ExcalidrawElement[]): string[] {
  const ids = new Set<string>();
  for (const element of elements) {
    if (element.type === "image" && !element.isDeleted && element.fileId) {
      ids.add(element.fileId);
    }
  }
  return [...ids];
}
