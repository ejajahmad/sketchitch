import { getDb } from "./db";
import { createId } from "./ids";
import type { SceneContent, SceneId, Snapshot } from "./types";

/** A new version is kept at most this often while someone is editing. */
export const SNAPSHOT_INTERVAL_MS = 10 * 60 * 1000;
/** Oldest versions beyond this count are dropped. */
export const MAX_SNAPSHOTS_PER_SCENE = 50;

export function shouldTakeSnapshot(lastSnapshotAt: number | null, now: number): boolean {
  return lastSnapshotAt === null || now - lastSnapshotAt >= SNAPSHOT_INTERVAL_MS;
}

/** Newest first. */
export async function listSnapshots(sceneId: SceneId): Promise<Snapshot[]> {
  const db = await getDb();
  const snapshots = await db.getAllFromIndex("snapshots", "bySceneId", sceneId);
  return snapshots.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getLatestSnapshotTime(sceneId: SceneId): Promise<number | null> {
  const [latest] = await listSnapshots(sceneId);
  return latest?.createdAt ?? null;
}

export async function takeSnapshot(
  sceneId: SceneId,
  content: SceneContent,
  thumbnail: string | null,
  now: number = Date.now(),
): Promise<Snapshot> {
  const snapshot: Snapshot = { id: createId(), sceneId, createdAt: now, thumbnail, ...content };
  const db = await getDb();
  await db.put("snapshots", snapshot);
  await pruneSnapshots(sceneId);
  return snapshot;
}

async function pruneSnapshots(sceneId: SceneId): Promise<void> {
  const extra = (await listSnapshots(sceneId)).slice(MAX_SNAPSHOTS_PER_SCENE);
  if (extra.length === 0) return;
  const db = await getDb();
  const tx = db.transaction("snapshots", "readwrite");
  await Promise.all([...extra.map((snapshot) => tx.store.delete(snapshot.id)), tx.done]);
}
