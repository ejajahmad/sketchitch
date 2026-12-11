// Deciding what to copy between this device and the account. The newest
// edit wins, drawing by drawing, like folder sync.
import type { SceneId } from "../types";

/** What sync needs to know about a drawing on either side. */
export interface SyncStamp {
  id: SceneId;
  updatedAt: number;
}

/** A drawing deleted for good elsewhere leaves a marker, so other devices delete it too. */
export interface RemoteStamp extends SyncStamp {
  deletedForever?: boolean;
}

export interface SyncPlan {
  upload: SceneId[];
  download: SceneId[];
  /** Deleted for good on another device. */
  deleteHere: SceneId[];
}

export function planSync(local: readonly SyncStamp[], remote: readonly RemoteStamp[]): SyncPlan {
  const plan: SyncPlan = { upload: [], download: [], deleteHere: [] };
  const remoteById = new Map(remote.map((stamp) => [stamp.id, stamp]));
  const localIds = new Set(local.map((stamp) => stamp.id));

  for (const here of local) {
    const there = remoteById.get(here.id);
    if (!there) plan.upload.push(here.id);
    else if (there.deletedForever) {
      // A later edit here brings the drawing back rather than losing that edit.
      if (here.updatedAt > there.updatedAt) plan.upload.push(here.id);
      else plan.deleteHere.push(here.id);
    } else if (here.updatedAt > there.updatedAt) plan.upload.push(here.id);
    else if (there.updatedAt > here.updatedAt) plan.download.push(here.id);
  }

  for (const there of remote) {
    if (!localIds.has(there.id) && !there.deletedForever) plan.download.push(there.id);
  }
  return plan;
}

/** Whether a change seen in the account should replace the copy here. */
export function shouldApplyRemote(remote: RemoteStamp, local: SyncStamp | undefined): boolean {
  if (!local) return !remote.deletedForever;
  return remote.updatedAt > local.updatedAt;
}
