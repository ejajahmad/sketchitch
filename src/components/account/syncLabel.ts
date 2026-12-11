import type { SyncStatus } from "@/lib/cloud/cloudSync";

/** Short words for the account menu. */
export function syncLabel(status: SyncStatus): string {
  switch (status) {
    case "syncing":
      return "Syncing…";
    case "synced":
      return "All drawings synced";
    case "offline":
      return "Offline: changes will sync when you're back online";
    case "error":
      return "Sync hit a problem. Reload the page to try again.";
    case "off":
      return "Sync is starting…";
  }
}
