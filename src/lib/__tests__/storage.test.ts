import "fake-indexeddb/auto";
import type { BinaryFileData, LibraryItems } from "@excalidraw/excalidraw/types";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SCENE_NAME } from "../config";
import { resetDbForTests } from "../db";
import { getFiles, saveFiles } from "../files";
import { createFolder, deleteFolder, listFolders, renameFolder } from "../folders";
import { loadLibrary, saveLibrary } from "../library";
import {
  createScene,
  deleteSceneForever,
  duplicateScene,
  getScene,
  listScenes,
  moveScene,
  renameScene,
  saveSceneContent,
} from "../scenes";
import { element } from "./fixtures";

beforeEach(async () => {
  await resetDbForTests();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(1_000);
});

afterEach(() => vi.useRealTimers());

describe("scenes", () => {
  it("creates an empty drawing with a default name", async () => {
    const meta = await createScene();
    expect(meta).toMatchObject({ name: DEFAULT_SCENE_NAME, folderId: null, createdAt: 1_000, thumbnail: null });
    expect(await getScene(meta.id)).toMatchObject({ elements: [], appState: {} });
  });

  it("uses the default name for blank names and trims others", async () => {
    expect((await createScene({ name: "   " })).name).toBe(DEFAULT_SCENE_NAME);
    expect((await createScene({ name: "  Plan  " })).name).toBe("Plan");
  });

  it("returns null for a drawing that doesn't exist", async () => {
    expect(await getScene("nope")).toBeNull();
  });

  it("saves content and moves the drawing to the top of recent", async () => {
    const meta = await createScene();
    const rect = element({ type: "rectangle" });
    vi.setSystemTime(2_000);
    await saveSceneContent(meta.id, { elements: [rect], appState: { scrollX: 4 } }, { thumbnail: "data:x" });

    const saved = await getScene(meta.id);
    expect(saved?.elements).toEqual([rect]);
    expect(saved?.appState).toEqual({ scrollX: 4 });
    expect(saved?.thumbnail).toBe("data:x");
    expect(saved?.updatedAt).toBe(2_000);
  });

  it("keeps the updated time and thumbnail for view-only saves", async () => {
    const meta = await createScene();
    await saveSceneContent(meta.id, { elements: [], appState: {} }, { thumbnail: "data:x" });
    vi.setSystemTime(5_000);
    await saveSceneContent(meta.id, { elements: [], appState: { scrollX: 9 } }, { markUpdated: false });

    const saved = await getScene(meta.id);
    expect(saved?.updatedAt).toBe(1_000);
    expect(saved?.thumbnail).toBe("data:x");
    expect(saved?.appState).toEqual({ scrollX: 9 });
  });

  it("refuses to save a drawing that doesn't exist", async () => {
    await expect(saveSceneContent("nope", { elements: [], appState: {} })).rejects.toThrow("does not exist");
  });

  it("renames and moves drawings", async () => {
    const meta = await createScene();
    await renameScene(meta.id, "Renamed");
    await moveScene(meta.id, "folder-1");
    expect(await getScene(meta.id)).toMatchObject({ name: "Renamed", folderId: "folder-1" });
  });

  it("duplicates content, folder and thumbnail under a new id", async () => {
    const rect = element({ type: "rectangle" });
    const original = await createScene({ name: "Plan", folderId: "f", content: { elements: [rect], appState: {} } });
    await saveSceneContent(original.id, { elements: [rect], appState: {} }, { thumbnail: "data:thumb" });

    const copy = await duplicateScene(original.id);
    expect(copy.id).not.toBe(original.id);
    expect(await getScene(copy.id)).toMatchObject({
      name: "Plan (copy)",
      folderId: "f",
      thumbnail: "data:thumb",
      elements: [rect],
    });
  });

  it("deletes a drawing and its content for good", async () => {
    const keep = await createScene();
    const remove = await createScene();
    await deleteSceneForever(remove.id);
    expect((await listScenes()).map((s) => s.id)).toEqual([keep.id]);
    expect(await getScene(remove.id)).toBeNull();
  });
});

describe("folders", () => {
  it("lists folders alphabetically", async () => {
    await createFolder("Work");
    await createFolder("  Archive ");
    expect((await listFolders()).map((f) => f.name)).toEqual(["Archive", "Work"]);
  });

  it("rejects empty folder names", async () => {
    await expect(createFolder("  ")).rejects.toThrow("empty");
    const folder = await createFolder("Work");
    await expect(renameFolder(folder.id, "")).rejects.toThrow("empty");
  });

  it("renames a folder", async () => {
    const folder = await createFolder("Work");
    await renameFolder(folder.id, "Clients");
    expect((await listFolders())[0].name).toBe("Clients");
  });

  it("keeps a deleted folder's drawings by moving them out of it", async () => {
    const folder = await createFolder("Work");
    const other = await createFolder("Other");
    const inFolder = await createScene({ folderId: folder.id });
    const elsewhere = await createScene({ folderId: other.id });

    await deleteFolder(folder.id);

    expect((await listFolders()).map((f) => f.id)).toEqual([other.id]);
    expect((await getScene(inFolder.id))?.folderId).toBeNull();
    expect((await getScene(elsewhere.id))?.folderId).toBe(other.id);
  });
});

describe("files", () => {
  const file = (id: string, dataURL: string) => ({ id, dataURL, mimeType: "image/png", created: 1 }) as unknown as BinaryFileData;

  it("saves files and returns only the ones that exist", async () => {
    await saveFiles({ a: file("a", "data:a") });
    const found = await getFiles(["a", "missing"]);
    expect(found.map((f) => f.id)).toEqual(["a"]);
  });

  it("does not overwrite a file that is already stored", async () => {
    await saveFiles({ a: file("a", "data:first") });
    await saveFiles({ a: file("a", "data:second") });
    expect((await getFiles(["a"]))[0].dataURL).toBe("data:first");
  });
});

describe("library", () => {
  it("starts empty", async () => {
    expect(await loadLibrary()).toEqual([]);
  });

  it("round-trips saved items", async () => {
    const items = [{ id: "i1", status: "unpublished", elements: [], created: 1 }] as LibraryItems;
    await saveLibrary(items);
    expect(await loadLibrary()).toEqual(items);
  });
});
