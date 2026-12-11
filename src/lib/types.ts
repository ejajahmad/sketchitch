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
  /** When the drawing was moved to the trash; missing or null means it isn't in the trash. */
  deletedAt?: number | null;
  /** The live collaboration room this drawing is linked to, if any. */
  roomId?: string | null;
};

export type SceneContent = {
  elements: readonly ExcalidrawElement[];
  appState: SavedAppState;
};

export type Scene = SceneMeta & SceneContent;

export type SnapshotId = string;

/** A saved earlier version of a drawing, for version history. */
export type Snapshot = SceneContent & {
  id: SnapshotId;
  sceneId: SceneId;
  createdAt: number;
  thumbnail: string | null;
};

export type StoredFile = BinaryFileData;
