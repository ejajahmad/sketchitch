import { describe, expect, it } from "vitest";
import {
  buildDrawingFile,
  decideMerge,
  drawingFileName,
  isFileForDrawing,
  parseDrawingFile,
} from "../drawingFile";
import type { SceneMeta } from "../types";
import { element } from "./fixtures";

const meta: SceneMeta = {
  id: "1a2b3c4d-0000-4000-8000-000000000000",
  name: "Product roadmap",
  folderId: "f1",
  createdAt: 10,
  updatedAt: 20,
  thumbnail: "data:thumb",
  deletedAt: null,
};

describe("drawing files", () => {
  it("round-trips a drawing with its folder and images", () => {
    const rect = element({ type: "rectangle" });
    const files = { img: { id: "img", dataURL: "data:x", mimeType: "image/png", created: 1 } };
    const text = buildDrawingFile(
      meta,
      { id: "f1", name: "Work", createdAt: 1 },
      { elements: [rect], appState: { viewBackgroundColor: "#fff" } },
      files as never,
    );
    const parsed = parseDrawingFile(text);
    expect(parsed?.info).toEqual({
      id: meta.id,
      name: "Product roadmap",
      folder: { id: "f1", name: "Work" },
      createdAt: 10,
      updatedAt: 20,
      deletedAt: null,
    });
    expect(parsed?.content.elements).toEqual([rect]);
    expect(parsed?.files).toEqual(files);
  });

  it("is still a normal Excalidraw file", () => {
    const data = JSON.parse(buildDrawingFile(meta, null, { elements: [], appState: {} }, {}));
    expect(data.type).toBe("excalidraw");
    expect(data.version).toBe(2);
  });

  it("ignores files this app didn't write, and broken files", () => {
    expect(parseDrawingFile(JSON.stringify({ type: "excalidraw", elements: [] }))).toBeNull();
    expect(parseDrawingFile("{not json")).toBeNull();
    expect(parseDrawingFile(JSON.stringify({ type: "other", elements: [] }))).toBeNull();
  });

  it("names files after the drawing, with a short id to keep them unique", () => {
    expect(drawingFileName(meta)).toBe("product-roadmap--1a2b3c4d.excalidraw");
    expect(drawingFileName({ ...meta, name: "  ✏️ ?? " })).toBe("drawing--1a2b3c4d.excalidraw");
  });

  it("recognises a drawing's file after it was renamed", () => {
    expect(isFileForDrawing("old-name--1a2b3c4d.excalidraw", meta.id)).toBe(true);
    expect(isFileForDrawing("old-name--99999999.excalidraw", meta.id)).toBe(false);
  });
});

describe("decideMerge", () => {
  it("creates missing drawings", () => {
    expect(decideMerge(undefined, { updatedAt: 1 })).toBe("create");
  });

  it("lets the newer copy win", () => {
    expect(decideMerge({ updatedAt: 1 }, { updatedAt: 2 })).toBe("update");
    expect(decideMerge({ updatedAt: 3 }, { updatedAt: 2 })).toBe("skip");
  });

  it("skips identical timestamps", () => {
    expect(decideMerge({ updatedAt: 2 }, { updatedAt: 2 })).toBe("skip");
  });
});
