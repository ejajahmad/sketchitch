import { CaptureUpdateAction } from "@excalidraw/excalidraw";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { getFiles } from "@/lib/files";
import { takeSnapshot } from "@/lib/history";
import { renderThumbnail } from "@/lib/rendering";
import { getImageFileIds, pickSavedAppState } from "@/lib/sceneState";
import type { Snapshot } from "@/lib/types";

/**
 * Puts an earlier version back on the canvas. The current drawing is saved as
 * a version first, and the change goes through the editor's undo history, so
 * restoring can always be reversed (Ctrl/Cmd+Z, or restore the newer version).
 */
export async function restoreVersion(
  api: ExcalidrawImperativeAPI,
  sceneId: string,
  snapshot: Snapshot,
): Promise<void> {
  const currentElements = api.getSceneElements() as readonly ExcalidrawElement[];
  const appState = api.getAppState();
  const currentThumbnail = await renderThumbnail({
    elements: currentElements,
    files: api.getFiles(),
    background: appState.viewBackgroundColor,
  });
  await takeSnapshot(
    sceneId,
    { elements: currentElements, appState: pickSavedAppState(appState) },
    currentThumbnail,
  );

  api.addFiles(await getFiles(getImageFileIds(snapshot.elements)));
  api.updateScene({
    elements: snapshot.elements,
    captureUpdate: CaptureUpdateAction.IMMEDIATELY,
  });
}
