"use client";

import { useSyncExternalStore } from "react";
import { getAccountState, getServerAccountState, subscribeToAccount, type AccountState } from "@/lib/account";
import { getSyncStatus, subscribeToSyncStatus, type SyncStatus } from "@/lib/cloud/cloudSync";

export function useAccount(): AccountState {
  return useSyncExternalStore(subscribeToAccount, getAccountState, getServerAccountState);
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(subscribeToSyncStatus, getSyncStatus, () => "off" as const);
}
