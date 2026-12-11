import { DEFAULT_SCENE_NAME } from "./config";
import { getDb } from "./db";
import { createId } from "./ids";
import type { FolderId, Scene, SceneContent, SceneId, SceneMeta } from "./types";

const EMPTY_CONTENT: SceneContent = { elements: [], appState: {} };

// ---------- Change notifications ----------
// Lets other features (folder sync) react to changes without this module
// knowing about them.

/** "remote" changes came from the account (cloud sync), so sync mustn't send them back. */
export type SceneChange = { id: SceneId; kind: "saved" | "deleted"; source?: "local" | "remote" };
const changeListeners = new Set<(change: SceneChange) => void>();

export function subscribeToSceneChanges(listener: (change: SceneChange) => void): () => void {
  changeListeners.add(listener);
  return () => changeListeners.delete(listener);
}

function notifyChange(change: SceneChange): void {
  for (const listener of changeListeners) listener(change);
}

// ---------- Reading ----------

export function isInTrash(meta: Pick<SceneMeta, "deletedAt">): boolean {
  return typeof meta.deletedAt === "number";
}

/** Drawings that are not in the trash. */
export async function listScenes(): Promise<SceneMeta[]> {
  return (await listAllScenes()).filter((meta) => !isInTrash(meta));
}

export async function listTrashedScenes(): Promise<SceneMeta[]> {
  return (await listAllScenes()).filter(isInTrash);
}

/** Every drawing, including the trash (used by backup and sync). */
export async function listAllScenes(): Promise<SceneMeta[]> {
  const db = await getDb();
  return db.getAll("sceneMeta");
}

export async function getScene(id: SceneId): Promise<Scene | null> {
  const db = await getDb();
  const [meta, content] = await Promise.all([
    db.get("sceneMeta", id),
    db.get("sceneContent", id),
  ]);
  if (!meta) return null;
  return { ...meta, ...(content ?? EMPTY_CONTENT), id };
}

export async function createScene(
  options: { name?: string; folderId?: FolderId | null; content?: SceneContent } = {},
): Promise<SceneMeta> {
  const now = Date.now();
  const meta: SceneMeta = {
    id: createId(),
    name: cleanName(options.name),
    folderId: options.folderId ?? null,
    createdAt: now,
    updatedAt: now,
    thumbnail: null,
  };
  const db = await getDb();
  const tx = db.transaction(["sceneMeta", "sceneContent"], "readwrite");
  await Promise.all([
    tx.objectStore("sceneMeta").put(meta),
    tx.objectStore("sceneContent").put({ id: meta.id, ...(options.content ?? EMPTY_CONTENT) }),
    tx.done,
  ]);
  return meta;
}

type SaveOptions = {
  /** New preview image; leave undefined to keep the current one. */
  thumbnail?: string | null;
  /** False for view-only changes (scroll, zoom) so the drawing doesn't jump to the top of "recent". */
  markUpdated?: boolean;
};

export async function saveSceneContent(
  id: SceneId,
  content: SceneContent,
  { thumbnail, markUpdated = true }: SaveOptions = {},
): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["sceneMeta", "sceneContent"], "readwrite");
  const meta = await tx.objectStore("sceneMeta").get(id);
  if (!meta) {
    tx.abort();
    // Aborting rejects tx.done; swallow that so only our clearer error surfaces.
    await tx.done.catch(() => {});
    throw new Error(`Drawing ${id} does not exist`);
  }
  const updated: SceneMeta = {
    ...meta,
    updatedAt: markUpdated ? Date.now() : meta.updatedAt,
    thumbnail: thumbnail === undefined ? meta.thumbnail : thumbnail,
  };
  await Promise.all([
    tx.objectStore("sceneMeta").put(updated),
    tx.objectStore("sceneContent").put({ id, ...content }),
    tx.done,
  ]);
  if (markUpdated) notifyChange({ id, kind: "saved" });
}

/**
 * Writes a whole drawing as given, creating or replacing it (used by restore
 * and sync). Pass `fromAccount` when it came from cloud sync, so open pages
 * refresh without sync sending it back.
 */
export async function putScene(meta: SceneMeta, content: SceneContent, { fromAccount = false } = {}): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["sceneMeta", "sceneContent"], "readwrite");
  await Promise.all([
    tx.objectStore("sceneMeta").put(meta),
    tx.objectStore("sceneContent").put({ id: meta.id, ...content }),
    tx.done,
  ]);
  if (fromAccount) notifyChange({ id: meta.id, kind: "saved", source: "remote" });
}

export async function renameScene(id: SceneId, name: string): Promise<void> {
  await updateMeta(id, { name: cleanName(name) });
}

export async function moveScene(id: SceneId, folderId: FolderId | null): Promise<void> {
  await updateMeta(id, { folderId });
}

export async function moveSceneToTrash(id: SceneId, now: number = Date.now()): Promise<void> {
  await updateMeta(id, { deletedAt: now });
}

export async function restoreSceneFromTrash(id: SceneId): Promise<void> {
  await updateMeta(id, { deletedAt: null });
}

/** Removes a drawing and its version history for good. */
export async function deleteSceneForever(id: SceneId, { fromAccount = false } = {}): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["sceneMeta", "sceneContent", "snapshots"], "readwrite");
  const snapshotIds = await tx.objectStore("snapshots").index("bySceneId").getAllKeys(id);
  await Promise.all([
    tx.objectStore("sceneMeta").delete(id),
    tx.objectStore("sceneContent").delete(id),
    ...snapshotIds.map((snapshotId) => tx.objectStore("snapshots").delete(snapshotId)),
    tx.done,
  ]);
  notifyChange({ id, kind: "deleted", source: fromAccount ? "remote" : "local" });
}

/** Links a drawing to a live collaboration room, or unlinks it with null. */
export async function setSceneRoom(id: SceneId, roomId: string | null): Promise<void> {
  await updateMeta(id, { roomId });
}

export async function findSceneByRoom(roomId: string): Promise<SceneMeta | null> {
  return (await listAllScenes()).find((meta) => meta.roomId === roomId) ?? null;
}

/**
 * Removes every drawing, folder and image from this browser without telling
 * sync, for "remove my drawings from this device" when signing out. The
 * account keeps its copies.
 */
export async function clearDrawingsOnThisDevice(): Promise<void> {
  const db = await getDb();
  const stores = ["sceneMeta", "sceneContent", "snapshots", "folders", "files"] as const;
  const tx = db.transaction([...stores], "readwrite");
  await Promise.all([...stores.map((store) => tx.objectStore(store).clear()), tx.done]);
}

export async function duplicateScene(id: SceneId): Promise<SceneMeta> {
  const original = await getScene(id);
  if (!original) throw new Error(`Drawing ${id} does not exist`);
  const copy = await createScene({
    name: `${original.name} (copy)`,
    folderId: original.folderId,
    content: { elements: original.elements, appState: original.appState },
  });
  await updateMeta(copy.id, { thumbnail: original.thumbnail });
  return { ...copy, thumbnail: original.thumbnail };
}

async function updateMeta(id: SceneId, changes: Partial<SceneMeta>): Promise<void> {
  const db = await getDb();
  const meta = await db.get("sceneMeta", id);
  if (!meta) throw new Error(`Drawing ${id} does not exist`);
  await db.put("sceneMeta", { ...meta, ...changes, id, updatedAt: Date.now() });
  notifyChange({ id, kind: "saved" });
}

export function cleanName(name: string | undefined): string {
  const trimmed = name?.trim();
  return trimmed ? trimmed : DEFAULT_SCENE_NAME;
}
