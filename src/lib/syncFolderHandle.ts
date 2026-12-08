// Browser-only: a SyncFolder backed by a folder the user picked on disk
// (File System Access API, Chrome and Edge). The folder can live inside
// Dropbox, iCloud Drive or Google Drive to sync across computers.
import type { SyncFolder } from "./sync";

// Permission methods aren't in TypeScript's DOM types yet.
type PermissionedHandle = FileSystemDirectoryHandle & {
  queryPermission(options: { mode: "readwrite" }): Promise<PermissionState>;
  requestPermission(options: { mode: "readwrite" }): Promise<PermissionState>;
  values(): AsyncIterable<FileSystemHandle>;
};

type PickerWindow = Window & {
  showDirectoryPicker?: (options: { mode: "readwrite"; id?: string }) => Promise<FileSystemDirectoryHandle>;
};

export function isFolderSyncSupported(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

export async function pickSyncFolder(): Promise<FileSystemDirectoryHandle> {
  const picker = (window as PickerWindow).showDirectoryPicker;
  if (!picker) throw new Error("This browser can't sync to a folder.");
  return picker({ mode: "readwrite", id: "sketchitch-sync" });
}

/** Browsers forget folder permission between visits; "prompt" means ask again with a click. */
export async function getFolderPermission(handle: FileSystemDirectoryHandle): Promise<PermissionState> {
  return (handle as PermissionedHandle).queryPermission({ mode: "readwrite" });
}

/** Must run inside a click handler. */
export async function requestFolderPermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  return (await (handle as PermissionedHandle).requestPermission({ mode: "readwrite" })) === "granted";
}

export function folderFromHandle(handle: FileSystemDirectoryHandle): SyncFolder {
  return {
    async list() {
      const names: string[] = [];
      for await (const entry of (handle as PermissionedHandle).values()) {
        if (entry.kind === "file") names.push(entry.name);
      }
      return names;
    },
    async read(name) {
      const file = await (await handle.getFileHandle(name)).getFile();
      return file.text();
    },
    async write(name, text) {
      const writable = await (await handle.getFileHandle(name, { create: true })).createWritable();
      await writable.write(text);
      await writable.close();
    },
    async remove(name) {
      await handle.removeEntry(name).catch(() => {
        // Already gone (removed on another computer); nothing to do.
      });
    },
  };
}
