import type { ExcalidrawInitialDataState } from "@excalidraw/excalidraw/types";
import { getFiles } from "@/lib/files";
import { loadLibrary } from "@/lib/library";
import { getImageFileIds } from "@/lib/sceneState";
import { getScene, isInTrash } from "@/lib/scenes";
import { getTheme } from "@/lib/theme";

export type LoadedBoard = {
  sceneId: string;
  name: string;
  /** The live collaboration room this drawing is linked to, if any. */
  roomId: string | null;
  initialData: ExcalidrawInitialDataState;
};

/** Reads everything the editor needs to open a drawing. Returns null if it doesn't exist or is in the trash. */
export async function loadBoard(sceneId: string): Promise<LoadedBoard | null> {
  const scene = await getScene(sceneId);
  if (!scene || isInTrash(scene)) return null;
  const [files, libraryItems] = await Promise.all([
    getFiles(getImageFileIds(scene.elements)),
    loadLibrary(),
  ]);
  const hasSavedView = scene.appState.scrollX !== undefined;
  return {
    sceneId,
    name: scene.name,
    roomId: scene.roomId ?? null,
    initialData: {
      elements: scene.elements,
      appState: { ...scene.appState, name: scene.name, theme: getTheme() },
      files: Object.fromEntries(files.map((file) => [file.id, file])),
      libraryItems,
      // Imported drawings have no saved view yet, so center on their content.
      scrollToContent: !hasSavedView,
    },
  };
}
