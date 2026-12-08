// The ".excalidraw" file format, used by backups and folder sync.
// Files stay openable in Excalidraw itself; the extra "sketchitch" field
// carries what's needed to put a drawing back in the right place here.
import type { BinaryFiles } from "@excalidraw/excalidraw/types";
import type { Folder, SceneContent, SceneMeta } from "./types";

export const DRAWING_EXTENSION = ".excalidraw";

export type DrawingFileInfo = {
  id: string;
  name: string;
  folder: Pick<Folder, "id" | "name"> | null;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
};

export type DrawingFile = {
  info: DrawingFileInfo;
  content: SceneContent;
  files: BinaryFiles;
};

export function buildDrawingFile(
  meta: SceneMeta,
  folder: Folder | null,
  content: SceneContent,
  files: BinaryFiles,
): string {
  const info: DrawingFileInfo = {
    id: meta.id,
    name: meta.name,
    folder: folder ? { id: folder.id, name: folder.name } : null,
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt,
    deletedAt: meta.deletedAt ?? null,
  };
  return JSON.stringify({
    type: "excalidraw",
    version: 2,
    source: "https://sketchitch.space",
    elements: content.elements,
    appState: content.appState,
    files,
    sketchitch: info,
  });
}

/** Returns null for anything that isn't a drawing saved by this app. */
export function parseDrawingFile(text: string): DrawingFile | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.type !== "excalidraw" || !Array.isArray(data.elements)) return null;
  const info = data.sketchitch;
  if (!isRecord(info) || typeof info.id !== "string" || typeof info.updatedAt !== "number") return null;

  return {
    info: {
      id: info.id,
      name: typeof info.name === "string" ? info.name : "Untitled drawing",
      folder: isFolderRef(info.folder) ? info.folder : null,
      createdAt: typeof info.createdAt === "number" ? info.createdAt : info.updatedAt,
      updatedAt: info.updatedAt,
      deletedAt: typeof info.deletedAt === "number" ? info.deletedAt : null,
    },
    content: {
      elements: data.elements as SceneContent["elements"],
      appState: isRecord(data.appState) ? (data.appState as SceneContent["appState"]) : {},
    },
    files: isRecord(data.files) ? (data.files as BinaryFiles) : {},
  };
}

/** e.g. "Product roadmap" → "product-roadmap--1a2b3c4d.excalidraw" */
export function drawingFileName(meta: Pick<SceneMeta, "id" | "name">): string {
  const slug =
    meta.name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "drawing";
  return `${slug}--${shortId(meta.id)}${DRAWING_EXTENSION}`;
}

/** Whether a file name belongs to the given drawing, whatever its name was when written. */
export function isFileForDrawing(fileName: string, id: string): boolean {
  return fileName.endsWith(`--${shortId(id)}${DRAWING_EXTENSION}`);
}

function shortId(id: string): string {
  return id.replace(/-/g, "").slice(0, 8);
}

export type MergeDecision = "create" | "update" | "skip";

/** Newer copy wins; equal timestamps mean nothing changed. */
export function decideMerge(
  local: Pick<SceneMeta, "updatedAt"> | undefined,
  incoming: Pick<DrawingFileInfo, "updatedAt">,
): MergeDecision {
  if (!local) return "create";
  return incoming.updatedAt > local.updatedAt ? "update" : "skip";
}

export function metaFromFileInfo(info: DrawingFileInfo, thumbnail: string | null): SceneMeta {
  return {
    id: info.id,
    name: info.name,
    folderId: info.folder?.id ?? null,
    createdAt: info.createdAt,
    updatedAt: info.updatedAt,
    deletedAt: info.deletedAt,
    thumbnail,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFolderRef(value: unknown): value is Pick<Folder, "id" | "name"> {
  return isRecord(value) && typeof value.id === "string" && typeof value.name === "string";
}
