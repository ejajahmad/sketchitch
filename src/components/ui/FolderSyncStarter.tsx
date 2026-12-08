"use client";

import { useEffect } from "react";
import { startFolderSync } from "@/lib/folderSync";

/** Starts folder sync on any page, so edits in the editor reach the folder too. */
export function FolderSyncStarter() {
  useEffect(() => {
    void startFolderSync();
  }, []);
  return null;
}
