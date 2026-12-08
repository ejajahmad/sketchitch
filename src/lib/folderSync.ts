// Browser-only: keeps the chosen sync folder up to date while the app is open.
// Exposed as a tiny store so any component can show the status.
import type { MakeThumbnail } from "./importDrawings";
import { renderThumbnail } from "./rendering";
import { subscribeToSceneChanges } from "./scenes";
import { deleteSetting, getSetting, setSetting } from "./settings";
import { pushScene, syncAll, type SyncFolder } from "./sync";
import {
  folderFromHandle,
  getFolderPermission,
  isFolderSyncSupported,
  pickSyncFolder,
  requestFolderPermission,
} from "./syncFolderHandle";
import type { SceneId } from "./types";

const HANDLE_KEY = "syncFolderHandle";
const PUSH_DELAY_MS = 1000;

export type FolderSyncStatus = "loading" | "unsupported" | "off" | "needs-permission" | "on";

export type FolderSyncState = {
  status: FolderSyncStatus;
  folderName: string | null;
  busy: boolean;
  lastSyncedAt: number | null;
  error: string | null;
  /** Goes up whenever sync changed drawings here, so lists know to reload. */
  importCount: number;
};

let state: FolderSyncState = {
  status: "loading",
  folderName: null,
  busy: false,
  lastSyncedAt: null,
  error: null,
  importCount: 0,
};
const listeners = new Set<() => void>();
let handle: FileSystemDirectoryHandle | null = null;
let started = false;

export function getFolderSyncState(): FolderSyncState {
  return state;
}

export function subscribeToFolderSync(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setState(changes: Partial<FolderSyncState>): void {
  state = { ...state, ...changes };
  for (const listener of listeners) listener();
}

/** Called once when the app loads; safe to call again. */
export async function startFolderSync(): Promise<void> {
  if (started) return;
  started = true;
  if (!isFolderSyncSupported()) return setState({ status: "unsupported" });

  subscribeToSceneChanges(({ id }) => queuePush(id));
  // Pick up changes made on another computer when the user comes back to the tab.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void syncNow();
  });

  handle = (await getSetting<FileSystemDirectoryHandle>(HANDLE_KEY)) ?? null;
  if (!handle) return setState({ status: "off" });
  const permission = await getFolderPermission(handle);
  setState({ status: permission === "granted" ? "on" : "needs-permission", folderName: handle.name });
  if (permission === "granted") await syncNow();
}

/** Must run inside a click handler (opens the folder picker). */
export async function connectFolder(): Promise<void> {
  try {
    handle = await pickSyncFolder();
  } catch {
    return; // Picker closed.
  }
  await setSetting(HANDLE_KEY, handle);
  setState({ status: "on", folderName: handle.name, error: null });
  await syncNow();
}

/** Must run inside a click handler (shows the browser's permission prompt). */
export async function reconnectFolder(): Promise<void> {
  if (!handle || !(await requestFolderPermission(handle))) return;
  setState({ status: "on", error: null });
  await syncNow();
}

export async function disconnectFolder(): Promise<void> {
  handle = null;
  pendingIds.clear();
  await deleteSetting(HANDLE_KEY);
  setState({ status: "off", folderName: null, lastSyncedAt: null, error: null });
}

export async function syncNow(): Promise<void> {
  const folder = activeFolder();
  if (!folder || state.busy) return;
  await runSyncStep(async () => {
    const summary = await syncAll(folder, makeThumbnail);
    if (summary.created + summary.updated > 0) setState({ importCount: state.importCount + 1 });
  });
}

// ---------- Pushing local edits ----------

const pendingIds = new Set<SceneId>();
let pushTimer: ReturnType<typeof setTimeout> | null = null;

function queuePush(id: SceneId): void {
  if (!activeFolder()) return;
  pendingIds.add(id);
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => void flushPushes(), PUSH_DELAY_MS);
}

async function flushPushes(): Promise<void> {
  const folder = activeFolder();
  if (!folder) return;
  const ids = [...pendingIds];
  pendingIds.clear();
  await runSyncStep(async () => {
    for (const id of ids) await pushScene(folder, id);
  });
}

// ---------- Helpers ----------

function activeFolder(): SyncFolder | null {
  return handle && state.status === "on" ? folderFromHandle(handle) : null;
}

async function runSyncStep(step: () => Promise<void>): Promise<void> {
  setState({ busy: true });
  try {
    await step();
    setState({ busy: false, lastSyncedAt: Date.now(), error: null });
  } catch (error) {
    // Permission can be revoked while the app is open.
    const lostAccess = error instanceof DOMException && error.name === "NotAllowedError";
    setState({
      busy: false,
      status: lostAccess ? "needs-permission" : state.status,
      error: lostAccess ? null : "Couldn't sync with the folder. Is it still there?",
    });
  }
}

const makeThumbnail: MakeThumbnail = (drawing) =>
  renderThumbnail({
    elements: drawing.content.elements,
    files: drawing.files,
    background: drawing.content.appState.viewBackgroundColor ?? "#ffffff",
  });
