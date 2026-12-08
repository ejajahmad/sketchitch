import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Folder, SceneContent, SceneMeta, Snapshot, StoredFile } from "./types";

// Kept from the original name: changing it would hide drawings already saved.
const DB_NAME = "sketchboard";
// Version 2 added version history (snapshots) and app settings.
const DB_VERSION = 2;

type LibraryRecord = { id: "personal"; items: unknown[] };

export interface AppDB extends DBSchema {
  // Metadata and content live in separate stores so the dashboard
  // can list drawings without loading every element.
  sceneMeta: { key: string; value: SceneMeta };
  sceneContent: { key: string; value: SceneContent & { id: string } };
  folders: { key: string; value: Folder };
  files: { key: string; value: StoredFile };
  library: { key: string; value: LibraryRecord };
  snapshots: { key: string; value: Snapshot; indexes: { bySceneId: string } };
  settings: { key: string; value: { key: string; value: unknown } };
}

let dbPromise: Promise<IDBPDatabase<AppDB>> | null = null;

export function getDb(): Promise<IDBPDatabase<AppDB>> {
  dbPromise ??= openDB<AppDB>(DB_NAME, DB_VERSION, {
    // Each step only adds what its version introduced, so existing
    // databases upgrade in place without losing drawings.
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        db.createObjectStore("sceneMeta", { keyPath: "id" });
        db.createObjectStore("sceneContent", { keyPath: "id" });
        db.createObjectStore("folders", { keyPath: "id" });
        db.createObjectStore("files", { keyPath: "id" });
        db.createObjectStore("library", { keyPath: "id" });
      }
      if (oldVersion < 2) {
        const snapshots = db.createObjectStore("snapshots", { keyPath: "id" });
        snapshots.createIndex("bySceneId", "sceneId");
        db.createObjectStore("settings", { keyPath: "key" });
      }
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
