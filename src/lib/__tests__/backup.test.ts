import "fake-indexeddb/auto";
import { strToU8, zipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { backupFileName, createBackup, readBackup, restoreBackup } from "../backup";
import { resetDbForTests } from "../db";
import { getFiles, saveFiles } from "../files";
import { createFolder, listFolders } from "../folders";
import { createScene, getScene, moveSceneToTrash, putScene, saveSceneContent } from "../scenes";
import { element } from "./fixtures";

const image = { id: "img", dataURL: "data:image/png;base64,AA==", mimeType: "image/png", created: 1 };

// Zip files can't store dates before 1980, so the clock starts somewhere realistic.
const T = Date.UTC(2026, 0, 1);

beforeEach(async () => {
  await resetDbForTests();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(T);
});

afterEach(() => vi.useRealTimers());

/** Fills the database with a folder, an empty folder, a drawing with an image, and a trashed drawing. */
async function seed() {
  const work = await createFolder("Work");
  await createFolder("Empty");
  const withImage = await createScene({ name: "Plan", folderId: work.id });
  await saveFiles({ img: image } as never);
  await saveSceneContent(
    withImage.id,
    { elements: [element({ type: "image", fileId: "img" })], appState: {} },
    { thumbnail: "data:thumb" },
  );
  const trashed = await createScene({ name: "Old" });
  await moveSceneToTrash(trashed.id);
  return { withImage, trashed };
}

describe("backup", () => {
  it("restores everything into an empty browser", async () => {
    const { withImage, trashed } = await seed();
    const backup = await createBackup();

    await resetDbForTests();
    const summary = await restoreBackup(backup);

    expect(summary).toEqual({ created: 2, updated: 0, skipped: 0 });
    expect((await listFolders()).map((f) => f.name)).toEqual(["Empty", "Work"]);
    const restored = await getScene(withImage.id);
    expect(restored?.name).toBe("Plan");
    expect(restored?.thumbnail).toBe("data:thumb");
    expect(restored?.elements).toHaveLength(1);
    expect(await getFiles(["img"])).toEqual([image]);
    expect((await getScene(trashed.id))?.deletedAt).toBe(T);
  });

  it("doesn't overwrite drawings edited after the backup", async () => {
    const { withImage } = await seed();
    const backup = await createBackup();
    vi.setSystemTime(T + 1_000);
    await saveSceneContent(withImage.id, { elements: [], appState: {} });

    const summary = await restoreBackup(backup);

    expect(summary).toEqual({ created: 0, updated: 0, skipped: 2 });
    expect((await getScene(withImage.id))?.elements).toEqual([]);
  });

  it("replaces older local copies", async () => {
    const { withImage } = await seed();
    vi.setSystemTime(T + 1_000);
    const newer = { elements: [element({ type: "ellipse" })], appState: {} };
    await saveSceneContent(withImage.id, newer);
    const backup = await createBackup();
    // Put this browser back to the older version.
    const current = (await getScene(withImage.id))!;
    await putScene({ ...current, updatedAt: T }, { elements: [], appState: {} });

    const summary = await restoreBackup(backup);

    expect(summary).toEqual({ created: 0, updated: 1, skipped: 1 });
    expect((await getScene(withImage.id))?.elements).toEqual(newer.elements);
  });

  it("explains files that aren't backups", async () => {
    expect(() => readBackup(strToU8("not a zip"))).toThrow("isn't a .zip backup");
    const otherZip = zipSync({ "manifest.json": strToU8(JSON.stringify({ app: "other" })) });
    expect(() => readBackup(otherZip)).toThrow("isn't a sketchitch backup");
  });

  it("names backups by date", () => {
    expect(backupFileName(new Date("2026-12-08T10:00:00Z"))).toBe("sketchitch-backup-2026-12-08.zip");
  });
});
