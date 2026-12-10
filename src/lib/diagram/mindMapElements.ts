// Mind-map editing on real elements. An idea is any box whose customData has
// `mindMap: { parentId }`; the central idea has parentId null.
import { COLORS } from "../templates/shapes";
import { containerOf, moveElements, withChanges, type Element, type Offset } from "./elements";
import { buildChildren, findRoot, layoutMindMap } from "./mindmap";
import type { Box } from "./geometry";

const IDEA_SHAPES = new Set(["rectangle", "ellipse", "diamond"]);
const BRANCH_FILLS = [COLORS.blue, COLORS.green, COLORS.orange, COLORS.violet, COLORS.red];

/** The idea's parent id, null for a central idea, undefined if it isn't part of a mind map. */
export function mindMapParent(element: Element): string | null | undefined {
  const data = element.customData?.mindMap as { parentId?: string | null } | undefined;
  return data ? (data.parentId ?? null) : undefined;
}

/** The shape an action applies to: the selected shape, or the shape a selected label belongs to. */
export function ideaTarget(elements: readonly Element[], selectedId: string): Element | null {
  const byId = new Map(elements.map((e) => [e.id, e]));
  const selected = byId.get(selectedId);
  if (!selected || selected.isDeleted) return null;
  const shape = containerOf(selected) ? byId.get(containerOf(selected)!) : selected;
  return shape && IDEA_SHAPES.has(shape.type) && !shape.isDeleted ? shape : null;
}

export type IdeaPlan = {
  parentId: string;
  fill: string;
  /** Where the new idea sorts among its siblings (only the order matters). */
  sortY: number;
};

/** Tab adds a child; Enter adds a sibling (or a child of the central idea). */
export function planIdea(elements: readonly Element[], target: Element, kind: "child" | "sibling"): IdeaPlan {
  const parentOfTarget = mindMapParent(target);
  const asSibling = kind === "sibling" && typeof parentOfTarget === "string";
  const parentId = asSibling ? parentOfTarget : target.id;
  const siblings = elements.filter((e) => !e.isDeleted && mindMapParent(e) === parentId);
  const sortY = asSibling ? target.y + 0.5 : Math.max(target.y, ...siblings.map((s) => s.y)) + 1;
  return { parentId, fill: pickFill(elements, parentId, siblings.length), sortY };
}

function pickFill(elements: readonly Element[], parentId: string, siblingCount: number): string {
  const parent = elements.find((e) => e.id === parentId);
  // Children of the central idea each get a branch colour; deeper ideas share their branch's.
  if (parent && mindMapParent(parent) && parent.backgroundColor !== "transparent") return parent.backgroundColor;
  return BRANCH_FILLS[siblingCount % BRANCH_FILLS.length];
}

/**
 * Adds a new idea and the arrow to it, marks the parent as part of the map
 * (a plain shape becomes the central idea), and lays the whole map out again.
 */
export function addIdea(elements: readonly Element[], plan: IdeaPlan, idea: Element, arrow: Element): Element[] {
  const parent = elements.find((e) => e.id === plan.parentId);
  if (!parent) return [...elements];
  const arrowRef = { id: arrow.id, type: "arrow" as const };

  const updated = elements.map((e) => {
    if (e.id !== parent.id) return e;
    const customData = mindMapParent(e) === undefined ? { ...e.customData, mindMap: { parentId: null } } : e.customData;
    return withChanges(e, { customData, boundElements: [...(e.boundElements ?? []), arrowRef] });
  });
  const newIdea = withChanges(idea, {
    x: parent.x,
    y: plan.sortY,
    backgroundColor: plan.fill,
    customData: { mindMap: { parentId: parent.id } },
    boundElements: [...(idea.boundElements ?? []), arrowRef],
  });
  const newArrow = withChanges(arrow, {
    customData: { mindMapEdge: true },
    startBinding: { elementId: parent.id, focus: 0, gap: 6 },
    endBinding: { elementId: idea.id, focus: 0, gap: 6 },
  } as Partial<Element>);

  return layoutMapOf([...updated, newIdea, newArrow], idea.id);
}

/** Re-lays out the whole mind map that `id` belongs to. */
export function layoutMapOf(elements: readonly Element[], id: string): Element[] {
  const ideas = elements.filter((e) => !e.isDeleted && mindMapParent(e) !== undefined);
  const parentOf = new Map(ideas.map((e) => [e.id, mindMapParent(e) ?? null]));
  if (!parentOf.has(id)) return [...elements];
  const rootId = findRoot(id, parentOf);

  const boxes = new Map<string, Box>(ideas.map((e) => [e.id, { x: e.x, y: e.y, width: e.width, height: e.height }]));
  const children = buildChildren(ideas.map((e) => ({ id: e.id, parentId: parentOf.get(e.id) ?? null, y: e.y })));
  const positions = layoutMindMap(rootId, boxes, children);

  const offsets = new Map<string, Offset>();
  for (const [ideaId, position] of positions) {
    const box = boxes.get(ideaId)!;
    offsets.set(ideaId, { dx: position.x - box.x, dy: position.y - box.y });
  }
  return moveElements(elements, offsets);
}
