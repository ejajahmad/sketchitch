// Where to put a group of new elements so it doesn't land on top of a drawing.

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** Space left between the drawing and what's added beside it. */
export const PLACEMENT_GAP = 120;

export function boundsOf(boxes: readonly Box[]): Bounds | null {
  if (boxes.length === 0) return null;
  return {
    minX: Math.min(...boxes.map((box) => box.x)),
    minY: Math.min(...boxes.map((box) => box.y)),
    maxX: Math.max(...boxes.map((box) => box.x + box.width)),
    maxY: Math.max(...boxes.map((box) => box.y + box.height)),
  };
}

/**
 * How far to move `added` so it sits to the right of `existing`, lined up with
 * its top. With nothing existing, it's centred on `fallbackCentre` instead.
 */
export function besideOffset(
  added: readonly Box[],
  existing: readonly Box[],
  fallbackCentre: { x: number; y: number },
): { dx: number; dy: number } {
  const addedBounds = boundsOf(added);
  if (!addedBounds) return { dx: 0, dy: 0 };
  const existingBounds = boundsOf(existing);
  if (!existingBounds) {
    return {
      dx: fallbackCentre.x - (addedBounds.minX + addedBounds.maxX) / 2,
      dy: fallbackCentre.y - (addedBounds.minY + addedBounds.maxY) / 2,
    };
  }
  return {
    dx: existingBounds.maxX + PLACEMENT_GAP - addedBounds.minX,
    dy: existingBounds.minY - addedBounds.minY,
  };
}
