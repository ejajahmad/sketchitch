import { getDb } from "./db";
import { createId } from "./ids";
import type { Folder, FolderId } from "./types";

export async function listFolders(): Promise<Folder[]> {
  const db = await getDb();
  const folders = await db.getAll("folders");
  return folders.sort((a, b) => a.name.localeCompare(b.name));
}

export async function createFolder(name: string): Promise<Folder> {
  const folder: Folder = { id: createId(), name: requireName(name), createdAt: Date.now() };
  const db = await getDb();
  await db.put("folders", folder);
  return folder;
}

export async function renameFolder(id: FolderId, name: string): Promise<void> {
  const db = await getDb();
  const folder = await db.get("folders", id);
  if (!folder) throw new Error(`Folder ${id} does not exist`);
  await db.put("folders", { ...folder, name: requireName(name) });
}

/** Makes sure a folder with this id exists (used when restoring drawings into it). */
export async function ensureFolder(folder: Pick<Folder, "id" | "name">): Promise<void> {
  const db = await getDb();
  if (await db.getKey("folders", folder.id)) return;
  await db.put("folders", { id: folder.id, name: requireName(folder.name), createdAt: Date.now() });
}

/** Deletes the folder but keeps its drawings, moving them to the top level. */
export async function deleteFolder(id: FolderId): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["folders", "sceneMeta"], "readwrite");
  const scenes = tx.objectStore("sceneMeta");
  for (const scene of await scenes.getAll()) {
    if (scene.folderId === id) await scenes.put({ ...scene, folderId: null });
  }
  await tx.objectStore("folders").delete(id);
  await tx.done;
}

function requireName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Folder name cannot be empty");
  return trimmed;
}
