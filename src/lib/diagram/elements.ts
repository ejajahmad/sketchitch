// Moves real editor elements around: shapes with their labels, and the
// arrows connecting them. Works on plain element objects so it can be tested.
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import { routeArrow, type Box } from "./geometry";

export type Element = ExcalidrawElement;
type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/** A copy with changes, marked as a new version so the editor's undo and sync see it. */
export function withChanges<T extends Element>(element: T, changes: Partial<Mutable<T>>): T {
  return {
    ...element,
    ...changes,
    version: element.version + 1,
    versionNonce: Math.floor(Math.random() * 2 ** 31),
    updated: Date.now(),
  };
}

export function boxOf(element: Pick<Element, "x" | "y" | "width" | "height">): Box {
  return { x: element.x, y: element.y, width: element.width, height: element.height };
}

export function isArrow(element: Element): element is Extract<Element, { type: "arrow" }> {
  return element.type === "arrow";
}

/** Text that belongs to a shape or arrow (its label). */
export function containerOf(element: Element): string | null {
  return element.type === "text" ? element.containerId : null;
}

export type Offset = { dx: number; dy: number };

/**
 * Moves the given elements (and their labels) by their offsets, then redraws
 * every arrow attached to something that moved.
 */
export function moveElements(elements: readonly Element[], offsets: ReadonlyMap<string, Offset>): Element[] {
  if (offsets.size === 0) return [...elements];
  const moved = elements.map((element) => {
    const offset = offsets.get(element.id) ?? offsetOfContainer(element, offsets);
    if (!offset || (offset.dx === 0 && offset.dy === 0)) return element;
    return withChanges(element, { x: element.x + offset.dx, y: element.y + offset.dy });
  });
  return rerouteArrows(moved, new Set(offsets.keys()));
}

function offsetOfContainer(element: Element, offsets: ReadonlyMap<string, Offset>): Offset | undefined {
  const container = containerOf(element);
  return container ? offsets.get(container) : undefined;
}

/** Straightens arrows bound at both ends whose shapes are in `changedIds`. */
export function rerouteArrows(elements: readonly Element[], changedIds: ReadonlySet<string>): Element[] {
  const byId = new Map(elements.map((element) => [element.id, element]));
  const rerouted = new Map<string, Element>();

  for (const element of elements) {
    if (!isArrow(element) || element.isDeleted || changedIds.has(element.id)) continue;
    const startId = element.startBinding?.elementId;
    const endId = element.endBinding?.elementId;
    if (!startId || !endId || !(changedIds.has(startId) || changedIds.has(endId))) continue;
    const start = byId.get(startId);
    const end = byId.get(endId);
    if (!start || !end) continue;

    const route = routeArrow(boxOf(start), boxOf(end));
    const [, [dx, dy]] = route.points;
    rerouted.set(
      element.id,
      withChanges(element, {
        x: route.x,
        y: route.y,
        points: route.points.map(([px, py]) => [px, py]) as unknown as typeof element.points,
        width: Math.abs(dx),
        height: Math.abs(dy),
        elbowed: false,
      } as Partial<Mutable<typeof element>>),
    );
  }

  return elements.map((element) => {
    const arrow = rerouted.get(element.id);
    if (arrow) return arrow;
    // Keep arrow labels in the middle of their arrow.
    const container = containerOf(element);
    const owner = container ? rerouted.get(container) : undefined;
    if (!owner || !isArrow(owner)) return element;
    const [, [dx, dy]] = owner.points;
    return withChanges(element, {
      x: owner.x + dx / 2 - element.width / 2,
      y: owner.y + dy / 2 - element.height / 2,
    });
  });
}

export type ArrowLink = { arrowId: string; from: string; to: string };

/** Connects arrows to the shapes at each end (both sides record the link), then draws them. */
export function bindArrows(elements: readonly Element[], links: readonly ArrowLink[]): Element[] {
  const byArrow = new Map(links.map((link) => [link.arrowId, link]));
  const arrowsOf = new Map<string, string[]>();
  for (const link of links) {
    for (const shapeId of [link.from, link.to]) arrowsOf.set(shapeId, [...(arrowsOf.get(shapeId) ?? []), link.arrowId]);
  }
  const bound = elements.map((element) => {
    const link = byArrow.get(element.id);
    if (link && isArrow(element)) {
      return withChanges<Element>(element, {
        startBinding: { elementId: link.from, focus: 0, gap: 6 },
        endBinding: { elementId: link.to, focus: 0, gap: 6 },
      } as Partial<Element>);
    }
    const arrowIds = arrowsOf.get(element.id);
    if (!arrowIds) return element;
    const existing = element.boundElements ?? [];
    const added = arrowIds.filter((id) => !existing.some((b) => b.id === id)).map((id) => ({ id, type: "arrow" as const }));
    return withChanges(element, { boundElements: [...existing, ...added] });
  });
  return rerouteArrows(bound, new Set(links.flatMap((link) => [link.from, link.to])));
}
