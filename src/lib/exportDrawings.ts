// Reads drawings out of this browser as self-contained ".excalidraw" files.
import type { BinaryFiles } from "@excalidraw/excalidraw/types";
import { buildDrawingFile } from "./drawingFile";
import { getFiles } from "./files";
import { listFolders } from "./folders";
import { getScene } from "./scenes";
import { getImageFileIds } from "./sceneState";
import type { Folder, SceneId } from "./types";

/** Returns the file text for a drawing, with its images embedded, or null if it's gone. */
export async function exportDrawing(
  id: SceneId,
  folders?: readonly Folder[],
): Promise<string | null> {
  const scene = await getScene(id);
  if (!scene) return null;
  const allFolders = folders ?? (await listFolders());
  const folder = allFolders.find((f) => f.id === scene.folderId) ?? null;
  const files: BinaryFiles = {};
  for (const file of await getFiles(getImageFileIds(scene.elements))) files[file.id] = file;
  return buildDrawingFile(
    scene,
    folder,
    { elements: scene.elements, appState: scene.appState },
    files,
  );
}
