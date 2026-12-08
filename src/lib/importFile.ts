// Browser-only: imports a .excalidraw file from disk as a new drawing.
import { saveFiles } from "./files";
import { pickSavedAppState } from "./sceneState";
import { createScene } from "./scenes";
import type { FolderId, SceneMeta } from "./types";

export async function importDrawingFile(
  file: File,
  folderId: FolderId | null,
): Promise<SceneMeta> {
  const { loadFromBlob } = await import("@excalidraw/excalidraw");
  const data = await loadFromBlob(file, null, null);
  await saveFiles(data.files);
  return createScene({
    name: fileNameWithoutExtension(file.name),
    folderId,
    content: { elements: data.elements, appState: pickSavedAppState(data.appState) },
  });
}

export function fileNameWithoutExtension(fileName: string): string {
  return fileName.replace(/\.[^./]+$/, "");
}
