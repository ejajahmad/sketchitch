import type { FolderId, SceneMeta } from "./types";

/** "all" shows every drawing; null shows only drawings outside any folder. */
export type FolderFilter = FolderId | null | "all";

export function filterScenes(
  scenes: readonly SceneMeta[],
  folder: FolderFilter,
  query: string,
): SceneMeta[] {
  const search = query.trim().toLowerCase();
  return scenes
    .filter((scene) => folder === "all" || scene.folderId === folder)
    .filter((scene) => !search || scene.name.toLowerCase().includes(search))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function formatUpdatedAt(timestamp: number, now: number = Date.now()): string {
  const elapsed = Math.max(0, now - timestamp);
  if (elapsed < MINUTE) return "just now";
  if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)} min ago`;
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)} h ago`;
  if (elapsed < 7 * DAY) return `${Math.floor(elapsed / DAY)} d ago`;
  return new Date(timestamp).toLocaleDateString();
}

/** The drawing edited most recently, or null when there are none. */
export function getMostRecentScene(scenes: readonly SceneMeta[]): SceneMeta | null {
  let latest: SceneMeta | null = null;
  for (const scene of scenes) {
    if (!latest || scene.updatedAt > latest.updatedAt) latest = scene;
  }
  return latest;
}
