// Browser-only actions that change the drawing through the editor's API.
// Each one is a single undoable step.
import { CaptureUpdateAction, convertToExcalidrawElements } from "@excalidraw/excalidraw";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { withChanges, type Element } from "@/lib/diagram/elements";
import { MIND_MAP_NODE } from "@/lib/diagram/mindmap";
import { addIdea, ideaTarget, mindMapParent, planIdea } from "@/lib/diagram/mindMapElements";
import { tidyElements } from "@/lib/diagram/tidyElements";
import { COLORS } from "@/lib/templates/shapes";
import { centreOn } from "@/lib/templates/convert";
import { besideOffset } from "@/lib/placement";

type Api = ExcalidrawImperativeAPI;

function allElements(api: Api): Element[] {
  // Includes deleted elements, so undo history stays intact.
  return [...api.getSceneElementsIncludingDeleted()] as Element[];
}

function selectedIds(api: Api): string[] {
  return Object.keys(api.getAppState().selectedElementIds).filter((id) => api.getAppState().selectedElementIds[id]);
}

function commit(api: Api, elements: readonly ExcalidrawElement[], select?: readonly string[]): void {
  api.updateScene({
    elements,
    ...(select ? { appState: { selectedElementIds: Object.fromEntries(select.map((id) => [id, true as const])) } } : {}),
    captureUpdate: CaptureUpdateAction.IMMEDIATELY,
  });
}

/** The middle of what's on screen, in drawing coordinates. */
export function viewportCentre(api: Api): { x: number; y: number } {
  const { scrollX, scrollY, zoom, width, height } = api.getAppState();
  return { x: -scrollX + width / 2 / zoom.value, y: -scrollY + height / 2 / zoom.value };
}

export function insertElements(api: Api, elements: readonly ExcalidrawElement[]): void {
  const placed = centreOn(elements, viewportCentre(api));
  commit(api, [...allElements(api), ...placed], selectableIds(placed));
}

/**
 * Adds elements to the right of the drawing (or mid-screen if it's empty), so
 * they never cover existing shapes. Returns them as placed, e.g. to zoom to.
 */
export function insertBesideDrawing(api: Api, elements: readonly ExcalidrawElement[]): ExcalidrawElement[] {
  const existing = api.getSceneElements();
  const { dx, dy } = besideOffset(elements, existing, viewportCentre(api));
  const placed = elements.map((element) => ({ ...element, x: element.x + dx, y: element.y + dy }));
  commit(api, [...allElements(api), ...placed], selectableIds(placed));
  return placed;
}

/** Labels inside shapes move with their shape, so only the shapes are selected. */
function selectableIds(elements: readonly ExcalidrawElement[]): string[] {
  return elements.filter((e) => e.type !== "text" || !("containerId" in e && e.containerId)).map((e) => e.id);
}

export function tidyUp(api: Api): void {
  const tidied = tidyElements(allElements(api), new Set(selectedIds(api)));
  if (!tidied) {
    api.setToast({ message: "Nothing to tidy: add a few shapes first.", closable: true, duration: 3000 });
    return;
  }
  commit(api, tidied);
  api.scrollToContent(undefined, { fitToViewport: true, viewportZoomFactor: 0.9, animate: true });
}

/** Whether Tab/Enter on this shape (or the selection) means "add an idea" outside mind-map mode. */
export function isMindMapIdea(api: Api, shapeId?: string): boolean {
  const ids = shapeId ? [shapeId] : selectedIds(api);
  if (ids.length !== 1) return false;
  const target = ideaTarget(allElements(api), ids[0]);
  return target !== null && mindMapParent(target) !== undefined;
}

/** Adds a mind-map idea next to the selected one. Returns the new idea's id. */
export function addMindMapIdea(api: Api, kind: "child" | "sibling", fromId?: string): string | null {
  const elements = allElements(api);
  const ids = fromId ? [fromId] : selectedIds(api);

  if (ids.length === 0) {
    const centre = viewportCentre(api);
    const [root] = newIdeaShape(centre.x - MIND_MAP_NODE.width / 2, centre.y - MIND_MAP_NODE.height / 2, COLORS.yellow);
    const central = { ...root, customData: { mindMap: { parentId: null } } } as Element;
    commit(api, [...elements, central], [central.id]);
    return central.id;
  }

  const target = ids.length === 1 ? ideaTarget(elements, ids[0]) : null;
  if (!target) return null;
  const plan = planIdea(elements, target, kind);
  const [idea] = newIdeaShape(target.x, target.y, plan.fill);
  const [arrow] = convertToExcalidrawElements([{ type: "arrow", x: 0, y: 0, strokeColor: COLORS.ink }]) as Element[];
  commit(api, addIdea(elements, plan, idea, arrow), [idea.id]);
  return idea.id;
}

function newIdeaShape(x: number, y: number, fill: string): Element[] {
  return convertToExcalidrawElements([
    {
      type: "rectangle",
      x,
      y,
      ...MIND_MAP_NODE,
      backgroundColor: fill,
      fillStyle: "solid",
      roundness: { type: 3 },
      strokeColor: COLORS.ink,
    },
  ]) as Element[];
}

/** Saves a new slide order on the frames themselves, so it's kept with the drawing. */
export function setSlideOrder(api: Api, orderedIds: readonly string[]): void {
  const order = new Map(orderedIds.map((id, index) => [id, index]));
  const elements = allElements(api).map((element) =>
    order.has(element.id) && element.customData?.slideOrder !== order.get(element.id)
      ? withChanges(element, { customData: { ...element.customData, slideOrder: order.get(element.id) } })
      : element,
  );
  commit(api, elements);
}

export function setSlideNotes(api: Api, frameId: string, notes: string): void {
  const elements = allElements(api);
  const frame = elements.find((element) => element.id === frameId);
  if (!frame || (frame.customData?.notes ?? "") === notes) return;
  commit(
    api,
    elements.map((element) =>
      element === frame ? withChanges(element, { customData: { ...element.customData, notes } }) : element,
    ),
  );
}
