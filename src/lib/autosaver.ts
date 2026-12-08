// Browser-only: saves an open drawing shortly after the user stops editing.
import { getSceneVersion } from "@excalidraw/excalidraw";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, BinaryFiles } from "@excalidraw/excalidraw/types";
import { debounce, type Debounced } from "./debounce";
import { saveFiles } from "./files";
import { renderThumbnail } from "./rendering";
import { pickSavedAppState } from "./sceneState";
import { saveSceneContent } from "./scenes";

export type EditorSnapshot = {
  elements: readonly ExcalidrawElement[];
  appState: AppState;
  files: BinaryFiles;
};

const SAVE_DELAY_MS = 800;

export function createAutosaver(sceneId: string, initialVersion: number): Debounced<[EditorSnapshot]> {
  let lastSavedVersion = initialVersion;
  // Saves run one after another so a slow save can't overwrite a newer one.
  let queue: Promise<void> = Promise.resolve();

  const persist = async ({ elements, appState, files }: EditorSnapshot) => {
    const version = getSceneVersion(elements);
    const contentChanged = version !== lastSavedVersion;
    lastSavedVersion = version;

    await saveFiles(files);
    // Thumbnails are only re-rendered when the drawing itself changed,
    // not when the user merely scrolled or zoomed.
    const thumbnail = contentChanged
      ? await renderThumbnail({ elements, files, background: appState.viewBackgroundColor })
      : undefined;
    await saveSceneContent(
      sceneId,
      {
        elements: elements.filter((element) => !element.isDeleted),
        appState: pickSavedAppState(appState),
      },
      { thumbnail, markUpdated: contentChanged },
    );
  };

  return debounce((snapshot: EditorSnapshot) => {
    queue = queue
      .then(() => persist(snapshot))
      .catch((error) => console.error("Autosave failed", error));
  }, SAVE_DELAY_MS);
}
