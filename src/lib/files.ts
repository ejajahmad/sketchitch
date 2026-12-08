import type { BinaryFiles } from "@excalidraw/excalidraw/types";
import { getDb } from "./db";
import type { StoredFile } from "./types";

/**
 * Images are stored once by file id and shared across drawings,
 * so duplicating a drawing doesn't copy large image data.
 */
export async function saveFiles(files: BinaryFiles): Promise<void> {
  const db = await getDb();
  const tx = db.transaction("files", "readwrite");
  for (const file of Object.values(files)) {
    if (!(await tx.store.getKey(file.id))) await tx.store.put(file);
  }
  await tx.done;
}

export async function getFiles(ids: readonly string[]): Promise<StoredFile[]> {
  const db = await getDb();
  const files = await Promise.all(ids.map((id) => db.get("files", id)));
  return files.filter((file): file is StoredFile => file !== undefined);
}
