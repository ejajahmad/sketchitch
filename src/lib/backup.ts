// One-file backup of everything: a .zip with a manifest and one
// ".excalidraw" file per drawing (images embedded), so each drawing
// also opens on its own in any Excalidraw-compatible app.
import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from "fflate";
import { drawingFileName, parseDrawingFile, type DrawingFile } from "./drawingFile";
import { exportDrawing } from "./exportDrawings";
import { ensureFolder, listFolders } from "./folders";
import { importDrawings, type ImportSummary, type MakeThumbnail } from "./importDrawings";
import { listAllScenes } from "./scenes";
import type { Folder } from "./types";

const MANIFEST = "manifest.json";
const DRAWINGS_DIR = "drawings/";
const BACKUP_VERSION = 1;

type Manifest = {
  app: "sketchitch";
  version: number;
  exportedAt: number;
  folders: Folder[];
  /** Dashboard previews, so restoring doesn't need to re-render them. */
  thumbnails: Record<string, string | null>;
};

export async function createBackup(now: number = Date.now()): Promise<Uint8Array> {
  const [folders, scenes] = await Promise.all([listFolders(), listAllScenes()]);
  const manifest: Manifest = {
    app: "sketchitch",
    version: BACKUP_VERSION,
    exportedAt: now,
    folders,
    thumbnails: Object.fromEntries(scenes.map((scene) => [scene.id, scene.thumbnail])),
  };
  const entries: Zippable = { [MANIFEST]: strToU8(JSON.stringify(manifest)) };
  for (const scene of scenes) {
    const text = await exportDrawing(scene.id, folders);
    if (text) entries[DRAWINGS_DIR + drawingFileName(scene)] = strToU8(text);
  }
  // Drawing JSON compresses well; images are already compressed, so a mid level is plenty.
  return zipSync(entries, { level: 6 });
}

export type BackupContents = {
  exportedAt: number;
  folders: Folder[];
  drawings: DrawingFile[];
  thumbnails: Map<string, string | null>;
};

/** Throws a readable error if the file isn't a backup made by this app. */
export function readBackup(data: Uint8Array): BackupContents {
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(data);
  } catch {
    throw new Error("That file isn't a .zip backup.");
  }
  const manifest = parseManifest(entries[MANIFEST]);
  const drawings = Object.entries(entries)
    .filter(([path]) => path.startsWith(DRAWINGS_DIR))
    .map(([, bytes]) => parseDrawingFile(strFromU8(bytes)))
    .filter((drawing): drawing is DrawingFile => drawing !== null);
  return {
    exportedAt: manifest.exportedAt,
    folders: manifest.folders,
    drawings,
    thumbnails: new Map(Object.entries(manifest.thumbnails)),
  };
}

function parseManifest(bytes: Uint8Array | undefined): Manifest {
  const manifest = bytes ? (safeJson(strFromU8(bytes)) as Partial<Manifest> | null) : null;
  if (manifest?.app !== "sketchitch") throw new Error("That .zip isn't a sketchitch backup.");
  return {
    app: "sketchitch",
    version: manifest.version ?? BACKUP_VERSION,
    exportedAt: manifest.exportedAt ?? 0,
    folders: Array.isArray(manifest.folders) ? manifest.folders : [],
    thumbnails: manifest.thumbnails ?? {},
  };
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Merges a backup in: missing drawings are added, newer copies replace older ones. */
export async function restoreBackup(
  data: Uint8Array,
  makeThumbnail?: MakeThumbnail,
): Promise<ImportSummary> {
  const backup = readBackup(data);
  // Empty folders have no drawing to bring them back, so restore them directly.
  for (const folder of backup.folders) await ensureFolder(folder);
  return importDrawings(backup.drawings, { thumbnails: backup.thumbnails, makeThumbnail });
}

export function backupFileName(now: Date = new Date()): string {
  const date = now.toISOString().slice(0, 10);
  return `sketchitch-backup-${date}.zip`;
}
