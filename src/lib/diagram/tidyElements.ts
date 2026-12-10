// "Tidy up" for real drawings: works out what to move as one piece, lays the
// pieces out, and moves the elements.
import { boundsOf, type Box } from "./geometry";
import { containerOf, isArrow, moveElements, type Element, type Offset } from "./elements";
import { tidyLayout, type TidyEdge, type TidyNode } from "./tidy";

type Piece = TidyNode & { memberIds: string[] };

/** Returns the tidied elements, or null when there's nothing to arrange. */
export function tidyElements(elements: readonly Element[], selectedIds: ReadonlySet<string>): Element[] | null {
  const pieces = findPieces(elements, selectedIds);
  if (pieces.length < 2) return null;

  const pieceOf = new Map<string, string>();
  for (const piece of pieces) for (const id of piece.memberIds) pieceOf.set(id, piece.id);

  const edges: TidyEdge[] = [];
  for (const element of elements) {
    if (!isArrow(element) || element.isDeleted) continue;
    const from = pieceOf.get(element.startBinding?.elementId ?? "");
    const to = pieceOf.get(element.endBinding?.elementId ?? "");
    if (from && to) edges.push({ from, to });
  }

  const positions = tidyLayout(pieces, edges);
  const offsets = new Map<string, Offset>();
  for (const piece of pieces) {
    const target = positions.get(piece.id)!;
    const offset = { dx: target.x - piece.x, dy: target.y - piece.y };
    for (const id of piece.memberIds) offsets.set(id, offset);
  }
  return moveElements(elements, offsets);
}

/**
 * Shapes to arrange: the selection, or everything outside frames. A group
 * moves as one piece. Labels follow their shape; arrows are redrawn.
 */
function findPieces(elements: readonly Element[], selectedIds: ReadonlySet<string>): Piece[] {
  const useSelection = selectedIds.size > 0;
  const members = new Map<string, Element[]>();
  for (const element of elements) {
    if (element.isDeleted || element.type === "frame" || element.type === "magicframe" || containerOf(element)) continue;
    if (useSelection ? !selectedIds.has(element.id) : element.frameId) continue;
    const ungroupedArrow = (element.type === "arrow" || element.type === "line") && element.groupIds.length === 0;
    if (ungroupedArrow) continue;
    // groupIds run innermost to outermost; the outermost group is the piece.
    const key = element.groupIds.at(-1) ?? element.id;
    members.set(key, [...(members.get(key) ?? []), element]);
  }
  return [...members].map(([id, group]) => {
    const box = boundsOf(group.map((e) => ({ x: e.x, y: e.y, width: e.width, height: e.height }))) as Box;
    return { id, ...box, memberIds: group.map((e) => e.id) };
  });
}
