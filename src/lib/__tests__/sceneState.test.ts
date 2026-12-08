import type { AppState } from "@excalidraw/excalidraw/types";
import { describe, expect, it } from "vitest";
import { getImageFileIds, pickSavedAppState } from "../sceneState";
import { element } from "./fixtures";

describe("pickSavedAppState", () => {
  it("keeps only view settings worth restoring", () => {
    const appState = {
      viewBackgroundColor: "#fff",
      scrollX: 10,
      scrollY: -5,
      zoom: { value: 2 },
      gridSize: 20,
      gridModeEnabled: true,
      selectedElementIds: { a: true },
      openMenu: "canvas",
    } as unknown as Partial<AppState>;

    expect(pickSavedAppState(appState)).toEqual({
      viewBackgroundColor: "#fff",
      scrollX: 10,
      scrollY: -5,
      zoom: { value: 2 },
      gridSize: 20,
      gridModeEnabled: true,
    });
  });

  it("leaves out missing values instead of storing undefined", () => {
    const result = pickSavedAppState({ scrollX: 0 });
    expect(result).toEqual({ scrollX: 0 });
    expect(Object.keys(result)).toEqual(["scrollX"]);
  });
});

describe("getImageFileIds", () => {
  it("returns each visible image's file once", () => {
    const elements = [
      element({ type: "image", fileId: "one" }),
      element({ type: "image", fileId: "one" }),
      element({ type: "image", fileId: "two" }),
      element({ type: "rectangle" }),
    ];
    expect(getImageFileIds(elements)).toEqual(["one", "two"]);
  });

  it("skips deleted images and images still waiting for a file", () => {
    const elements = [
      element({ type: "image", fileId: "gone", isDeleted: true }),
      element({ type: "image", fileId: null }),
    ];
    expect(getImageFileIds(elements)).toEqual([]);
  });
});
