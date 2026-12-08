import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetDbForTests } from "../db";
import { buildDrawingFile, drawingFileName } from "../drawingFile";
import {
  createScene,
  deleteSceneForever,
  getScene,
  renameScene,
  saveSceneContent,
} from "../scenes";
import { pushScene, syncAll, type SyncFolder } from "../sync";
import type { SceneMeta } from "../types";
import { element } from "./fixtures";

/** An in-memory stand-in for a folder on disk. */
function memoryFolder(initial: Record<string, string> = {}): SyncFolder & { files: Map<string, string> } {
  const files = new Map(Object.entries(initial));
  return {
    files,
    list: async () => [...files.keys()],
    read: async (name) => files.get(name) ?? "",
    write: async (name, text) => void files.set(name, text),
    remove: async (name) => void files.delete(name),
  };
}

function fileFor(meta: SceneMeta, elements = [element({ type: "rectangle" })]) {
  return { [drawingFileName(meta)]: buildDrawingFile(meta, null, { elements, appState: {} }, {}) };
}

const remoteMeta: SceneMeta = {
  id: "aaaaaaaa-0000-4000-8000-000000000000",
  name: "From laptop",
  folderId: null,
  createdAt: 1,
  updatedAt: 5_000,
  thumbnail: null,
  deletedAt: null,
};

beforeEach(async () => {
  await resetDbForTests();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(1_000);
});

afterEach(() => vi.useRealTimers());

describe("syncAll", () => {
  it("writes local drawings into an empty folder", async () => {
    const scene = await createScene({ name: "Notes" });
    const folder = memoryFolder();

    const summary = await syncAll(folder);

    expect(summary.written).toBe(1);
    expect([...folder.files.keys()]).toEqual([drawingFileName(scene)]);
  });

  it("brings in drawings from the folder", async () => {
    const folder = memoryFolder(fileFor(remoteMeta));

    const summary = await syncAll(folder);

    expect(summary).toMatchObject({ created: 1, written: 0 });
    expect((await getScene(remoteMeta.id))?.name).toBe("From laptop");
  });

  it("keeps the newer copy on each side", async () => {
    const local = await createScene({ name: "Mine" });
    vi.setSystemTime(9_000);
    await saveSceneContent(local.id, { elements: [element({ type: "ellipse" })], appState: {} });
    const staleCopy = fileFor({ ...remoteMeta, id: local.id, name: "Mine", updatedAt: 2_000 }, []);
    const folder = memoryFolder({ ...staleCopy, ...fileFor(remoteMeta) });

    await syncAll(folder);

    expect((await getScene(local.id))?.elements).toHaveLength(1);
    const written = JSON.parse(folder.files.get(drawingFileName({ id: local.id, name: "Mine" }))!);
    expect(written.sketchitch.updatedAt).toBe(9_000);
  });

  it("does nothing the second time", async () => {
    await createScene();
    const folder = memoryFolder(fileFor(remoteMeta));
    await syncAll(folder);
    expect(await syncAll(folder)).toEqual({ created: 0, updated: 0, skipped: 2, written: 0 });
  });

  it("leaves other files in the folder alone", async () => {
    const folder = memoryFolder({ "notes.txt": "hi", "plain.excalidraw": '{"type":"excalidraw","elements":[]}' });
    await syncAll(folder);
    expect(folder.files.get("notes.txt")).toBe("hi");
    expect(folder.files.has("plain.excalidraw")).toBe(true);
  });
});

describe("pushScene", () => {
  it("renames the file when the drawing is renamed", async () => {
    const scene = await createScene({ name: "Before" });
    const folder = memoryFolder();
    await pushScene(folder, scene.id);
    await renameScene(scene.id, "After");
    await pushScene(folder, scene.id);
    expect([...folder.files.keys()]).toEqual([drawingFileName({ id: scene.id, name: "After" })]);
  });

  it("removes the file when the drawing is deleted for good", async () => {
    const scene = await createScene();
    const folder = memoryFolder();
    await pushScene(folder, scene.id);
    await deleteSceneForever(scene.id);
    await pushScene(folder, scene.id);
    expect(folder.files.size).toBe(0);
  });
});
