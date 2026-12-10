import { describe, expect, it } from "vitest";
import { boundsOf, edgePoint, routeArrow } from "../diagram/geometry";
import { buildChildren, findRoot, layoutMindMap } from "../diagram/mindmap";
import { tidyLayout, type TidyNode } from "../diagram/tidy";

const box = (id: string, x = 0, y = 0, width = 100, height = 50): TidyNode => ({ id, x, y, width, height });

describe("geometry", () => {
  it("finds where a line leaves a box", () => {
    expect(edgePoint({ x: 0, y: 0, width: 100, height: 50 }, { x: 500, y: 25 })).toEqual({ x: 100, y: 25 });
    expect(edgePoint({ x: 0, y: 0, width: 100, height: 50 }, { x: 50, y: -300 })).toEqual({ x: 50, y: 0 });
  });

  it("routes an arrow edge to edge with gaps", () => {
    const route = routeArrow({ x: 0, y: 0, width: 100, height: 50 }, { x: 300, y: 0, width: 100, height: 50 }, 10);
    expect(route.x).toBe(110);
    expect(route.y).toBe(25);
    expect(route.points).toEqual([[0, 0], [180, 0]]);
  });

  it("doesn't flip arrows between touching boxes", () => {
    const route = routeArrow({ x: 0, y: 0, width: 100, height: 50 }, { x: 102, y: 0, width: 100, height: 50 }, 10);
    expect(route.points[1][0]).toBeGreaterThan(0);
  });

  it("measures bounds", () => {
    expect(boundsOf([])).toBeNull();
    expect(boundsOf([box("a", 0, 0), box("b", 200, 100)])).toEqual({ x: 0, y: 0, width: 300, height: 150 });
  });
});

describe("mind map", () => {
  it("orders children by height and finds the root", () => {
    const children = buildChildren([
      { id: "root", parentId: null, y: 0 },
      { id: "low", parentId: "root", y: 200 },
      { id: "high", parentId: "root", y: -100 },
      { id: "leaf", parentId: "low", y: 0 },
    ]);
    expect(children.get("root")).toEqual(["high", "low"]);
    const parentOf = new Map([["root", null], ["low", "root"], ["high", "root"], ["leaf", "low"]]);
    expect(findRoot("leaf", parentOf)).toBe("root");
  });

  it("survives loops in the parent chain", () => {
    expect(findRoot("a", new Map([["a", "b"], ["b", "a"]]))).toMatch(/a|b/);
  });

  it("places children to the right, centred on their parent, without overlap", () => {
    const boxes = new Map([
      ["root", box("root", 0, 0, 100, 40)],
      ["a", box("a", 0, 0, 80, 40)],
      ["b", box("b", 0, 0, 80, 40)],
      ["c", box("c", 0, 0, 80, 40)],
    ]);
    const positions = layoutMindMap("root", boxes, new Map([["root", ["a", "b", "c"]]]), { horizontal: 50, vertical: 10 });
    expect(positions.get("root")).toEqual({ x: 0, y: 0 });
    expect(positions.get("a")).toEqual({ x: 150, y: -50 });
    expect(positions.get("b")).toEqual({ x: 150, y: 0 });
    expect(positions.get("c")).toEqual({ x: 150, y: 50 });
  });

  it("gives deep subtrees enough room", () => {
    const boxes = new Map(["root", "a", "b", "a1", "a2", "a3"].map((id) => [id, box(id, 0, 0, 80, 40)]));
    const children = new Map([["root", ["a", "b"]], ["a", ["a1", "a2", "a3"]]]);
    const positions = layoutMindMap("root", boxes, children, { horizontal: 50, vertical: 10 });
    // a's subtree is 140 tall, so b starts below it.
    expect(positions.get("b")!.y - positions.get("a3")!.y).toBeGreaterThanOrEqual(40);
    expect(positions.get("a2")!.y).toBe(positions.get("a")!.y);
  });
});

describe("tidyLayout", () => {
  it("returns nothing for no shapes", () => {
    expect(tidyLayout([], []).size).toBe(0);
  });

  it("stacks a chain top to bottom and keeps the top-left corner", () => {
    const nodes = [box("c", 500, 20), box("a", 40, 300), box("b", 900, 10)];
    const positions = tidyLayout(nodes, [{ from: "a", to: "b" }, { from: "b", to: "c" }]);
    const [a, b, c] = ["a", "b", "c"].map((id) => positions.get(id)!);
    expect(a.y).toBeLessThan(b.y);
    expect(b.y).toBeLessThan(c.y);
    expect(a.x).toBe(b.x);
    expect(Math.min(a.x, b.x, c.x)).toBe(40);
    expect(Math.min(a.y, b.y, c.y)).toBe(10);
  });

  it("puts siblings side by side without overlapping", () => {
    const nodes = [box("root"), box("x"), box("y"), box("z")];
    const edges = ["x", "y", "z"].map((to) => ({ from: "root", to }));
    const positions = tidyLayout(nodes, edges);
    const xs = ["x", "y", "z"].map((id) => positions.get(id)!.x).sort((p, q) => p - q);
    expect(xs[1] - xs[0]).toBeGreaterThanOrEqual(100);
    expect(new Set(["x", "y", "z"].map((id) => positions.get(id)!.y)).size).toBe(1);
  });

  it("handles loops", () => {
    const positions = tidyLayout([box("a"), box("b"), box("c")], [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "a" },
    ]);
    expect(positions.size).toBe(3);
    expect(new Set([...positions.values()].map((p) => p.y)).size).toBe(3);
  });

  it("lines up unconnected shapes in a grid below the diagram", () => {
    const nodes = [box("a"), box("b"), ...Array.from({ length: 6 }, (_, i) => box(`loose${i}`, i * 10, 500))];
    const positions = tidyLayout(nodes, [{ from: "a", to: "b" }]);
    const diagramBottom = Math.max(positions.get("a")!.y, positions.get("b")!.y) + 50;
    const loose = [...positions].filter(([id]) => id.startsWith("loose")).map(([, p]) => p);
    expect(loose.every((p) => p.y > diagramBottom)).toBe(true);
    expect(new Set(loose.map((p) => p.y)).size).toBe(2); // 5 per row
  });

  it("ignores arrows to unknown shapes and arrows to themselves", () => {
    const positions = tidyLayout([box("a"), box("b")], [{ from: "a", to: "a" }, { from: "a", to: "ghost" }]);
    expect(positions.get("a")!.y).toBe(positions.get("b")!.y);
  });
});
