import type { LibraryItems } from "@excalidraw/excalidraw/types";
import { getDb } from "./db";

export async function loadLibrary(): Promise<LibraryItems> {
  const db = await getDb();
  const record = await db.get("library", "personal");
  return (record?.items ?? []) as LibraryItems;
}

export async function saveLibrary(items: LibraryItems): Promise<void> {
  const db = await getDb();
  await db.put("library", { id: "personal", items: [...items] });
}
