// Two-way sync between this browser and a folder of ".excalidraw" files.
// The folder is abstract so the rules can be tested without a real disk;
// see syncFolderHandle.ts for the browser's File System Access version.
import {
  DRAWING_EXTENSION,
  drawingFileName,
  isFileForDrawing,
  parseDrawingFile,
  type DrawingFile,
} from "./drawingFile";
import { exportDrawing } from "./exportDrawings";
import { listFolders } from "./folders";
import { importDrawings, type ImportSummary, type MakeThumbnail } from "./importDrawings";
import { getScene, listAllScenes } from "./scenes";
import type { SceneId, SceneMeta } from "./types";

export type SyncFolder = {
  /** File names directly inside the folder. */
  list(): Promise<string[]>;
  read(name: string): Promise<string>;
  write(name: string, text: string): Promise<void>;
  remove(name: string): Promise<void>;
};

export type SyncSummary = ImportSummary & { written: number };

/** Pulls newer drawings from the folder, then writes out anything newer here. */
export async function syncAll(folder: SyncFolder, makeThumbnail?: MakeThumbnail): Promise<SyncSummary> {
  const names = (await folder.list()).filter((name) => name.endsWith(DRAWING_EXTENSION));
  const onDisk = await readDrawings(folder, names);
  const imported = await importDrawings([...onDisk.values()], { makeThumbnail });

  let written = 0;
  for (const meta of await listAllScenes()) {
    const diskCopy = onDisk.get(meta.id);
    const upToDate = diskCopy && diskCopy.info.updatedAt >= meta.updatedAt;
    const correctlyNamed = names.includes(drawingFileName(meta));
    if (upToDate && correctlyNamed) continue;
    await writeScene(folder, meta, names);
    written++;
  }
  return { ...imported, written };
}

/** Writes one drawing after it changes here. */
export async function pushScene(folder: SyncFolder, id: SceneId): Promise<void> {
  const scene = await getScene(id);
  const names = await folder.list();
  if (scene) await writeScene(folder, scene, names);
  else await removeScene(folder, id, names);
}

async function writeScene(folder: SyncFolder, meta: SceneMeta, names: readonly string[]): Promise<void> {
  const text = await exportDrawing(meta.id, await listFolders());
  if (!text) return;
  const fileName = drawingFileName(meta);
  await folder.write(fileName, text);
  // A rename gives the drawing a new file name; drop the old one.
  for (const name of names) {
    if (name !== fileName && isFileForDrawing(name, meta.id)) await folder.remove(name);
  }
}

async function removeScene(folder: SyncFolder, id: SceneId, names: readonly string[]): Promise<void> {
  for (const name of names) if (isFileForDrawing(name, id)) await folder.remove(name);
}

/** Reads every app-made drawing in the folder; other files are left alone. */
async function readDrawings(folder: SyncFolder, names: readonly string[]): Promise<Map<string, DrawingFile>> {
  const drawings = new Map<string, DrawingFile>();
  for (const name of names) {
    const drawing = parseDrawingFile(await folder.read(name));
    if (!drawing) continue;
    const seen = drawings.get(drawing.info.id);
    if (!seen || drawing.info.updatedAt > seen.info.updatedAt) drawings.set(drawing.info.id, drawing);
  }
  return drawings;
}
