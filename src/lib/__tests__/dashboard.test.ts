import { describe, expect, it } from "vitest";
import { filterScenes, formatUpdatedAt, getMostRecentScene } from "../dashboard";
import type { SceneMeta } from "../types";

function scene(id: string, name: string, folderId: string | null, updatedAt: number): SceneMeta {
  return { id, name, folderId, updatedAt, createdAt: 0, thumbnail: null };
}

const scenes = [
  scene("a", "Roadmap", "work", 1),
  scene("b", "Shopping list", null, 3),
  scene("c", "Team ROADMAP v2", "work", 2),
];

describe("filterScenes", () => {
  it("shows every drawing, newest first, for 'all'", () => {
    expect(filterScenes(scenes, "all", "").map((s) => s.id)).toEqual(["b", "c", "a"]);
  });

  it("shows only drawings outside folders for null", () => {
    expect(filterScenes(scenes, null, "").map((s) => s.id)).toEqual(["b"]);
  });

  it("shows only drawings in the chosen folder", () => {
    expect(filterScenes(scenes, "work", "").map((s) => s.id)).toEqual(["c", "a"]);
  });

  it("matches names case-insensitively and ignores surrounding spaces", () => {
    expect(filterScenes(scenes, "all", "  roadmap ").map((s) => s.id)).toEqual(["c", "a"]);
  });

  it("returns nothing for an unknown folder", () => {
    expect(filterScenes(scenes, "missing", "")).toEqual([]);
  });

  it("does not reorder the input array", () => {
    const input = [...scenes];
    filterScenes(input, "all", "");
    expect(input.map((s) => s.id)).toEqual(["a", "b", "c"]);
  });
});

describe("formatUpdatedAt", () => {
  const now = Date.UTC(2026, 0, 31, 12);
  const minute = 60_000;

  it.each([
    [now - 30_000, "just now"],
    [now - 5 * minute, "5 min ago"],
    [now - 3 * 60 * minute, "3 h ago"],
    [now - 2 * 24 * 60 * minute, "2 d ago"],
  ])("formats %s as %s", (timestamp, expected) => {
    expect(formatUpdatedAt(timestamp, now)).toBe(expected);
  });

  it("treats timestamps in the future as just now", () => {
    expect(formatUpdatedAt(now + minute, now)).toBe("just now");
  });

  it("shows a date for anything older than a week", () => {
    const old = now - 30 * 24 * 60 * minute;
    expect(formatUpdatedAt(old, now)).toBe(new Date(old).toLocaleDateString());
  });
});

describe("getMostRecentScene", () => {
  it("returns the drawing with the latest update", () => {
    expect(getMostRecentScene(scenes)?.id).toBe("b");
  });

  it("returns null when there are no drawings", () => {
    expect(getMostRecentScene([])).toBeNull();
  });
});
