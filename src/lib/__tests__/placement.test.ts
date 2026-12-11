import { describe, expect, it } from "vitest";
import { PLACEMENT_GAP, besideOffset, boundsOf } from "../placement";

const box = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });

describe("boundsOf", () => {
  it("covers every box", () => {
    expect(boundsOf([box(0, 0, 10, 10), box(20, -5, 5, 30)])).toEqual({ minX: 0, minY: -5, maxX: 25, maxY: 25 });
  });

  it("is null for nothing", () => {
    expect(boundsOf([])).toBeNull();
  });
});

describe("besideOffset", () => {
  const centre = { x: 500, y: 300 };

  it("puts new elements to the right of the drawing, lined up with its top", () => {
    const existing = [box(0, 100, 200, 50), box(50, 300, 100, 100)];
    const added = [box(-40, -20, 80, 40)];
    const { dx, dy } = besideOffset(added, existing, centre);
    expect(-40 + dx).toBe(200 + PLACEMENT_GAP);
    expect(-20 + dy).toBe(100);
  });

  it("centres them on screen when the drawing is empty", () => {
    const { dx, dy } = besideOffset([box(0, 0, 100, 60)], [], centre);
    expect({ x: 50 + dx, y: 30 + dy }).toEqual(centre);
  });

  it("leaves nothing to move when nothing is added", () => {
    expect(besideOffset([], [box(0, 0, 10, 10)], centre)).toEqual({ dx: 0, dy: 0 });
  });
});
