import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDb, resetDbForTests } from "../db";
import {
  getLatestSnapshotTime,
  listSnapshots,
  MAX_SNAPSHOTS_PER_SCENE,
  shouldTakeSnapshot,
  SNAPSHOT_INTERVAL_MS,
  takeSnapshot,
} from "../history";
import {
  createScene,
  deleteSceneForever,
  getScene,
  listScenes,
  listTrashedScenes,
  moveSceneToTrash,
  restoreSceneFromTrash,
  subscribeToSceneChanges,
} from "../scenes";
import { getSetting, setSetting } from "../settings";
import { daysLeftInTrash, emptyTrash, isTrashExpired, purgeExpiredTrash, sortTrash } from "../trash";
import { element } from "./fixtures";

const DAY = 24 * 60 * 60 * 1000;

beforeEach(async () => {
  await resetDbForTests();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(1_000);
});

afterEach(() => vi.useRealTimers());

describe("trash", () => {
  it("hides trashed drawings from the main list and can restore them", async () => {
    const keep = await createScene({ name: "Keep" });
    const bin = await createScene({ name: "Bin" });
    await moveSceneToTrash(bin.id, 5_000);

    expect((await listScenes()).map((s) => s.id)).toEqual([keep.id]);
    expect((await listTrashedScenes()).map((s) => s.deletedAt)).toEqual([5_000]);

    await restoreSceneFromTrash(bin.id);
    expect(await listTrashedScenes()).toEqual([]);
    expect(await listScenes()).toHaveLength(2);
  });

  it("purges only drawings older than 30 days", async () => {
    const old = await createScene();
    const recent = await createScene();
    await moveSceneToTrash(old.id, 0);
    await moveSceneToTrash(recent.id, 25 * DAY);

    expect(await purgeExpiredTrash(30 * DAY)).toBe(1);
    expect(await getScene(old.id)).toBeNull();
    expect(await getScene(recent.id)).not.toBeNull();
  });

  it("empties the trash without touching other drawings", async () => {
    const keep = await createScene();
    await moveSceneToTrash((await createScene()).id);
    await emptyTrash();
    expect((await listScenes()).map((s) => s.id)).toEqual([keep.id]);
    expect(await listTrashedScenes()).toEqual([]);
  });

  it("counts days left, rounding up and never below zero", () => {
    expect(daysLeftInTrash(0, 0)).toBe(30);
    expect(daysLeftInTrash(0, 29.5 * DAY)).toBe(1);
    expect(daysLeftInTrash(0, 40 * DAY)).toBe(0);
    expect(isTrashExpired(0, 30 * DAY - 1)).toBe(false);
    expect(isTrashExpired(0, 30 * DAY)).toBe(true);
  });

  it("sorts the most recently trashed first", () => {
    const scenes = [{ deletedAt: 1 }, { deletedAt: 3 }, { deletedAt: 2 }] as never[];
    expect(sortTrash(scenes).map((s) => s.deletedAt)).toEqual([3, 2, 1]);
  });
});

describe("version history", () => {
  const content = { elements: [element({ type: "rectangle" })], appState: {} };

  it("takes a snapshot when none exists or the interval has passed", () => {
    expect(shouldTakeSnapshot(null, 0)).toBe(true);
    expect(shouldTakeSnapshot(0, SNAPSHOT_INTERVAL_MS - 1)).toBe(false);
    expect(shouldTakeSnapshot(0, SNAPSHOT_INTERVAL_MS)).toBe(true);
  });

  it("lists a drawing's snapshots newest first, and no one else's", async () => {
    await takeSnapshot("a", content, null, 1);
    await takeSnapshot("a", content, null, 3);
    await takeSnapshot("b", content, null, 2);
    expect((await listSnapshots("a")).map((s) => s.createdAt)).toEqual([3, 1]);
    expect(await getLatestSnapshotTime("a")).toBe(3);
    expect(await getLatestSnapshotTime("missing")).toBeNull();
  });

  it("keeps only the newest snapshots", async () => {
    for (let i = 0; i < MAX_SNAPSHOTS_PER_SCENE + 2; i++) await takeSnapshot("a", content, null, i);
    const kept = await listSnapshots("a");
    expect(kept).toHaveLength(MAX_SNAPSHOTS_PER_SCENE);
    expect(kept.at(-1)?.createdAt).toBe(2);
  });

  it("removes history when a drawing is deleted for good", async () => {
    const scene = await createScene();
    await takeSnapshot(scene.id, content, null);
    await deleteSceneForever(scene.id);
    expect(await listSnapshots(scene.id)).toEqual([]);
  });
});

describe("change notifications", () => {
  it("reports saves and deletions until unsubscribed", async () => {
    const changes: string[] = [];
    const unsubscribe = subscribeToSceneChanges(({ kind }) => changes.push(kind));
    const scene = await createScene();
    await moveSceneToTrash(scene.id);
    await deleteSceneForever(scene.id);
    unsubscribe();
    await createScene().then((s) => moveSceneToTrash(s.id));
    expect(changes).toEqual(["saved", "deleted"]);
  });
});

describe("settings", () => {
  it("stores and reads values", async () => {
    expect(await getSetting("x")).toBeUndefined();
    await setSetting("x", { a: 1 });
    expect(await getSetting("x")).toEqual({ a: 1 });
  });
});

describe("database upgrade", () => {
  it("keeps drawings saved before version history existed", async () => {
    await resetDbForTests();
    // Build a version 1 database by hand, as the first release did.
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open("sketchboard", 1);
      request.onupgradeneeded = () => {
        for (const name of ["sceneMeta", "sceneContent", "folders", "files", "library"]) {
          request.result.createObjectStore(name, { keyPath: "id" });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("sceneMeta", "readwrite");
        tx.objectStore("sceneMeta").put({ id: "old", name: "Old", folderId: null, createdAt: 1, updatedAt: 1, thumbnail: null });
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
      };
      request.onerror = () => reject(request.error);
    });

    const db = await getDb();
    expect(db.version).toBe(2);
    expect([...db.objectStoreNames]).toContain("snapshots");
    expect((await listScenes()).map((s) => s.id)).toEqual(["old"]);
  });
});
