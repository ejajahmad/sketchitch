import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, BinaryFileData } from "@excalidraw/excalidraw/types";

export type FolderId = string;
export type SceneId = string;

/** The subset of editor state worth restoring when a drawing is reopened. */
export type SavedAppState = Partial<
  Pick<
    AppState,
    "viewBackgroundColor" | "gridSize" | "gridModeEnabled" | "scrollX" | "scrollY" | "zoom"
  >
>;

export type Folder = {
  id: FolderId;
  name: string;
  createdAt: number;
};

/** Lightweight scene info for the dashboard (no drawing content). */
export type SceneMeta = {
  id: SceneId;
  name: string;
  folderId: FolderId | null;
  createdAt: number;
  updatedAt: number;
  /** PNG data URL used as a preview card on the dashboard. */
  thumbnail: string | null;
};

export type SceneContent = {
  elements: readonly ExcalidrawElement[];
  appState: SavedAppState;
};

export type Scene = SceneMeta & SceneContent;

export type StoredFile = BinaryFileData;
