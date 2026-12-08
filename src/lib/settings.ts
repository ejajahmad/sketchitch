import { getDb } from "./db";

// Small key-value store for app settings that must survive reloads.
// IndexedDB (unlike localStorage) can hold things like folder handles.

export async function getSetting<T>(key: string): Promise<T | undefined> {
  const db = await getDb();
  return (await db.get("settings", key))?.value as T | undefined;
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  const db = await getDb();
  await db.put("settings", { key, value });
}

export async function deleteSetting(key: string): Promise<void> {
  const db = await getDb();
  await db.delete("settings", key);
}
