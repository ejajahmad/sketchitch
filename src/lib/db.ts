import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Folder, SceneContent, SceneMeta, StoredFile } from "./types";

// Kept from the original name: changing it would hide drawings already saved.
const DB_NAME = "sketchboard";
const DB_VERSION = 1;

type LibraryRecord = { id: "personal"; items: unknown[] };

export interface AppDB extends DBSchema {
  // Metadata and content live in separate stores so the dashboard
  // can list drawings without loading every element.
  sceneMeta: { key: string; value: SceneMeta };
  sceneContent: { key: string; value: SceneContent & { id: string } };
  folders: { key: string; value: Folder };
  files: { key: string; value: StoredFile };
  library: { key: string; value: LibraryRecord };
}

let dbPromise: Promise<IDBPDatabase<AppDB>> | null = null;

export function getDb(): Promise<IDBPDatabase<AppDB>> {
  dbPromise ??= openDB<AppDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      db.createObjectStore("sceneMeta", { keyPath: "id" });
      db.createObjectStore("sceneContent", { keyPath: "id" });
      db.createObjectStore("folders", { keyPath: "id" });
      db.createObjectStore("files", { keyPath: "id" });
      db.createObjectStore("library", { keyPath: "id" });
    },
  });
  return dbPromise;
}

/** Test helper: drop the cached connection so each test gets a fresh database. */
export async function resetDbForTests(): Promise<void> {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
