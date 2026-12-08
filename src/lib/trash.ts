import { deleteSceneForever, isInTrash, listTrashedScenes } from "./scenes";
import type { SceneMeta } from "./types";

export const TRASH_RETENTION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export function isTrashExpired(deletedAt: number, now: number): boolean {
  return now - deletedAt >= TRASH_RETENTION_DAYS * DAY_MS;
}

/** Whole days left before a trashed drawing is deleted for good (never below 0). */
export function daysLeftInTrash(deletedAt: number, now: number): number {
  const msLeft = deletedAt + TRASH_RETENTION_DAYS * DAY_MS - now;
  return Math.max(0, Math.ceil(msLeft / DAY_MS));
}

/** Deletes drawings that have been in the trash longer than the retention period. */
export async function purgeExpiredTrash(now: number = Date.now()): Promise<number> {
  const expired = (await listTrashedScenes()).filter(
    (meta) => isInTrash(meta) && isTrashExpired(meta.deletedAt as number, now),
  );
  for (const meta of expired) await deleteSceneForever(meta.id);
  return expired.length;
}

export async function emptyTrash(): Promise<void> {
  for (const meta of await listTrashedScenes()) await deleteSceneForever(meta.id);
}

/** Most recently trashed first. */
export function sortTrash(scenes: readonly SceneMeta[]): SceneMeta[] {
  return [...scenes].sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0));
}
