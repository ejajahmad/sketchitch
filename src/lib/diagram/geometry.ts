// Plain geometry shared by templates, mind maps and "Tidy up".

export type Box = { x: number; y: number; width: number; height: number };
export type Point = { x: number; y: number };

export function center(box: Box): Point {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Where a line from the box's centre towards `target` leaves the box. */
export function edgePoint(box: Box, target: Point): Point {
  const c = center(box);
  const dx = target.x - c.x;
  const dy = target.y - c.y;
  if (dx === 0 && dy === 0) return c;
  const scaleX = dx === 0 ? Infinity : box.width / 2 / Math.abs(dx);
  const scaleY = dy === 0 ? Infinity : box.height / 2 / Math.abs(dy);
  const scale = Math.min(scaleX, scaleY);
  return { x: c.x + dx * scale, y: c.y + dy * scale };
}

export type ArrowRoute = { x: number; y: number; points: [number, number][] };

/** A straight arrow from one box's edge to another's, leaving a small gap at each end. */
export function routeArrow(from: Box, to: Box, gap = 6): ArrowRoute {
  const start = edgePoint(from, center(to));
  const end = edgePoint(to, center(from));
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  // Boxes that touch or overlap: skip the gaps rather than flipping the arrow.
  const trim = length > gap * 3 ? gap / length : 0;
  const sx = start.x + (end.x - start.x) * trim;
  const sy = start.y + (end.y - start.y) * trim;
  const ex = end.x - (end.x - start.x) * trim;
  const ey = end.y - (end.y - start.y) * trim;
  return { x: sx, y: sy, points: [[0, 0], [ex - sx, ey - sy]] };
}

/** Smallest box around all the given boxes; null for none. */
export function boundsOf(boxes: readonly Box[]): Box | null {
  if (boxes.length === 0) return null;
  const minX = Math.min(...boxes.map((b) => b.x));
  const minY = Math.min(...boxes.map((b) => b.y));
  const maxX = Math.max(...boxes.map((b) => b.x + b.width));
  const maxY = Math.max(...boxes.map((b) => b.y + b.height));
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}
