import { DEFAULT_SCENE_NAME } from "./config";
import { getDb } from "./db";
import { createId } from "./ids";
import type { FolderId, Scene, SceneContent, SceneId, SceneMeta } from "./types";

const EMPTY_CONTENT: SceneContent = { elements: [], appState: {} };

export async function listScenes(): Promise<SceneMeta[]> {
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
}

export async function renameScene(id: SceneId, name: string): Promise<void> {
  await updateMeta(id, { name: cleanName(name) });
}

export async function moveScene(id: SceneId, folderId: FolderId | null): Promise<void> {
  await updateMeta(id, { folderId });
}

export async function deleteScene(id: SceneId): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["sceneMeta", "sceneContent"], "readwrite");
  await Promise.all([
    tx.objectStore("sceneMeta").delete(id),
    tx.objectStore("sceneContent").delete(id),
    tx.done,
  ]);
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
}

export function cleanName(name: string | undefined): string {
  const trimmed = name?.trim();
  return trimmed ? trimmed : DEFAULT_SCENE_NAME;
}
