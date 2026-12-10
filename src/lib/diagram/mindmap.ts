// Mind maps: each idea remembers its parent (in the element's customData),
// and the layout is recomputed from that tree whenever an idea is added.
import type { Box, Point } from "./geometry";

export const MIND_MAP_GAP = { horizontal: 90, vertical: 22 };
export const MIND_MAP_NODE = { width: 180, height: 56 };

export type MindNode = { id: string; parentId: string | null; y: number };

/** Each node's children, top to bottom by where they are now (so dragging reorders them). */
export function buildChildren(nodes: readonly MindNode[]): Map<string, string[]> {
  const byParent = new Map<string, MindNode[]>();
  for (const node of nodes) {
    if (!node.parentId) continue;
    const siblings = byParent.get(node.parentId) ?? [];
    siblings.push(node);
    byParent.set(node.parentId, siblings);
  }
  const children = new Map<string, string[]>();
  for (const [parentId, siblings] of byParent) {
    // Stable sort keeps creation order for ideas at the same height.
    children.set(parentId, [...siblings].sort((a, b) => a.y - b.y).map((node) => node.id));
  }
  return children;
}

/** Follows parents up to the central idea. Stops on loops rather than spinning forever. */
export function findRoot(id: string, parentOf: ReadonlyMap<string, string | null>): string {
  const seen = new Set<string>();
  let current = id;
  while (!seen.has(current)) {
    seen.add(current);
    const parent = parentOf.get(current);
    if (!parent || !parentOf.has(parent)) return current;
    current = parent;
  }
  return current;
}

/**
 * Lays the tree out to the right of the root: each idea is vertically centred
 * on its children, and subtrees never overlap. The root stays where it is.
 */
export function layoutMindMap(
  rootId: string,
  boxes: ReadonlyMap<string, Box>,
  children: ReadonlyMap<string, readonly string[]>,
  gap = MIND_MAP_GAP,
): Map<string, Point> {
  const positions = new Map<string, Point>();
  const heights = new Map<string, number>();

  const subtreeHeight = (id: string, visiting: Set<string>): number => {
    const box = boxes.get(id);
    if (!box || visiting.has(id)) return 0;
    visiting.add(id);
    const kids = (children.get(id) ?? []).filter((kid) => boxes.has(kid));
    const kidsHeight =
      kids.reduce((sum, kid) => sum + subtreeHeight(kid, visiting), 0) + gap.vertical * Math.max(0, kids.length - 1);
    visiting.delete(id);
    const height = Math.max(box.height, kidsHeight);
    heights.set(id, height);
    return height;
  };

  const place = (id: string, x: number, centerY: number): void => {
    const box = boxes.get(id);
    if (!box || positions.has(id)) return;
    positions.set(id, { x, y: centerY - box.height / 2 });
    const kids = (children.get(id) ?? []).filter((kid) => boxes.has(kid) && !positions.has(kid));
    const total =
      kids.reduce((sum, kid) => sum + (heights.get(kid) ?? 0), 0) + gap.vertical * Math.max(0, kids.length - 1);
    let top = centerY - total / 2;
    for (const kid of kids) {
      const height = heights.get(kid) ?? 0;
      place(kid, x + box.width + gap.horizontal, top + height / 2);
      top += height + gap.vertical;
    }
  };

  const root = boxes.get(rootId);
  if (!root) return positions;
  subtreeHeight(rootId, new Set());
  place(rootId, root.x, root.y + root.height / 2);
  return positions;
}
