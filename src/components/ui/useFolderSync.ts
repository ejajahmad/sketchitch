"use client";

import { useSyncExternalStore } from "react";
import { getFolderSyncState, subscribeToFolderSync, type FolderSyncState } from "@/lib/folderSync";

const SERVER_STATE: FolderSyncState = {
  status: "loading",
  folderName: null,
  busy: false,
  lastSyncedAt: null,
  error: null,
  importCount: 0,
};

export function useFolderSync(): FolderSyncState {
  return useSyncExternalStore(subscribeToFolderSync, getFolderSyncState, () => SERVER_STATE);
}
