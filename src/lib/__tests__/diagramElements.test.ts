import { describe, expect, it } from "vitest";
import { bindArrows, moveElements, rerouteArrows, withChanges, type Element } from "../diagram/elements";
import { addIdea, ideaTarget, layoutMapOf, mindMapParent, planIdea } from "../diagram/mindMapElements";
import { tidyElements } from "../diagram/tidyElements";
import { element } from "./fixtures";

/** A shape with the fields these modules read. */
function shape(id: string, x: number, y: number, extra: Record<string, unknown> = {}): Element {
  return element({ id, type: "rectangle", x, y, width: 100, height: 50, version: 1, groupIds: [], boundElements: [], ...extra });
}

function arrowBetween(id: string, from: string, to: string): Element {
  return element({
    id,
    type: "arrow",
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    version: 1,
    groupIds: [],
    points: [[0, 0], [1, 1]],
    startBinding: { elementId: from, focus: 0, gap: 6 },
    endBinding: { elementId: to, focus: 0, gap: 6 },
  });
}

const byId = (elements: readonly Element[], id: string) => elements.find((e) => e.id === id)!;

describe("element edits", () => {
  it("bumps the version on every change", () => {
    const changed = withChanges(shape("a", 0, 0), { x: 5 });
    expect(changed.x).toBe(5);
    expect(changed.version).toBe(2);
  });

  it("moves shapes with their labels and redraws attached arrows", () => {
    const label = element({ id: "label", type: "text", containerId: "a", x: 10, y: 10, width: 20, height: 10, version: 1 });
    const elements = [shape("a", 0, 0), label, shape("b", 300, 0), arrowBetween("arrow", "a", "b")];
    const moved = moveElements(elements, new Map([["a", { dx: 0, dy: 200 }]]));
    expect(byId(moved, "a").y).toBe(200);
    expect(byId(moved, "label").y).toBe(210);
    const arrow = byId(moved, "arrow") as Element & { points: number[][] };
    expect(arrow.y).toBeGreaterThan(190); // starts at the moved shape (less the gap)
    expect(arrow.points[1][1]).toBeLessThan(0); // and heads up to b
  });

  it("leaves arrows alone when nothing they touch moved", () => {
    const elements = [shape("a", 0, 0), shape("b", 300, 0), arrowBetween("arrow", "a", "b")];
    expect(rerouteArrows(elements, new Set(["other"]))).toEqual(elements);
  });

  it("binds arrows on both sides", () => {
    const elements = [shape("a", 0, 0), shape("b", 300, 0), element({ id: "arrow", type: "arrow", version: 1, points: [[0, 0], [1, 1]] })];
    const bound = bindArrows(elements, [{ arrowId: "arrow", from: "a", to: "b" }]);
    expect(byId(bound, "a").boundElements).toEqual([{ id: "arrow", type: "arrow" }]);
    expect((byId(bound, "arrow") as Element & { startBinding: { elementId: string } }).startBinding.elementId).toBe("a");
    expect(byId(bound, "arrow").x).toBe(106);
  });
});

describe("tidyElements", () => {
  it("returns null when there's nothing to arrange", () => {
    expect(tidyElements([shape("a", 0, 0)], new Set())).toBeNull();
  });

  it("stacks connected shapes and keeps groups together", () => {
    const elements = [
      shape("a", 500, 500),
      shape("b", 0, 0),
      shape("g1", 900, 0, { groupIds: ["group"] }),
      shape("g2", 1000, 0, { groupIds: ["group"] }),
      arrowBetween("ab", "a", "b"),
    ];
    const tidied = tidyElements(elements, new Set())!;
    expect(byId(tidied, "a").y).toBeLessThan(byId(tidied, "b").y);
    expect(byId(tidied, "g2").x - byId(tidied, "g1").x).toBe(100);
  });

  it("only arranges the selection when there is one", () => {
    const elements = [shape("a", 0, 0), shape("b", 0, 400), shape("stay", 999, 999)];
    const tidied = tidyElements(elements, new Set(["a", "b"]))!;
    expect(byId(tidied, "stay")).toBe(elements[2]);
  });

  it("skips shapes inside frames unless selected", () => {
    const elements = [shape("a", 0, 0), shape("b", 400, 0), shape("inFrame", 50, 900, { frameId: "frame" })];
    const tidied = tidyElements(elements, new Set())!;
    expect(byId(tidied, "inFrame")).toBe(elements[2]);
  });
});

describe("mind map elements", () => {
  const map = () => [
    shape("root", 0, 0, { customData: { mindMap: { parentId: null } } }),
    shape("child", 200, 0, { customData: { mindMap: { parentId: "root" } }, backgroundColor: "#a5d8ff" }),
  ];

  it("knows which shapes are ideas", () => {
    expect(mindMapParent(map()[1])).toBe("root");
    expect(mindMapParent(map()[0])).toBeNull();
    expect(mindMapParent(shape("plain", 0, 0))).toBeUndefined();
  });

  it("targets the shape when its label is selected", () => {
    const label = element({ id: "label", type: "text", containerId: "child", version: 1 });
    expect(ideaTarget([...map(), label], "label")?.id).toBe("child");
    expect(ideaTarget(map(), "missing")).toBeNull();
  });

  it("plans children and siblings", () => {
    const [root, child] = map();
    expect(planIdea(map(), child, "child").parentId).toBe("child");
    expect(planIdea(map(), child, "sibling").parentId).toBe("root");
    // The central idea has no parent, so Enter adds a child.
    expect(planIdea(map(), root, "sibling").parentId).toBe("root");
    // Deeper ideas share their branch colour.
    expect(planIdea(map(), child, "child").fill).toBe("#a5d8ff");
  });

  it("adds an idea, connects it and lays the map out", () => {
    const elements = map();
    const plan = planIdea(elements, elements[1], "sibling");
    const idea = shape("new", 0, 0);
    const arrow = element({ id: "edge", type: "arrow", version: 1, points: [[0, 0], [1, 1]] });
    const result = addIdea(elements, plan, idea, arrow);
    const added = byId(result, "new");
    expect(mindMapParent(added)).toBe("root");
    expect(added.x).toBe(byId(result, "child").x);
    expect(added.y).toBeGreaterThan(byId(result, "child").y);
    expect(byId(result, "root").boundElements).toContainEqual({ id: "edge", type: "arrow" });
  });

  it("turns a plain shape into the central idea", () => {
    const plain = shape("plain", 0, 0);
    const plan = planIdea([plain], plain, "child");
    const result = addIdea([plain], plan, shape("new", 0, 0), element({ id: "edge", type: "arrow", version: 1, points: [[0, 0], [1, 1]] }));
    expect(mindMapParent(byId(result, "plain"))).toBeNull();
  });

  it("ignores layout requests for shapes outside a map", () => {
    const elements = [shape("plain", 0, 0)];
    expect(layoutMapOf(elements, "plain")).toEqual(elements);
  });
});
