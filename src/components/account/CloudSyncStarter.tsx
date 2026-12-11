"use client";

import { useEffect } from "react";
import { startCloudSync } from "@/lib/cloud/cloudSync";
import { useAccount } from "./useAccount";

/** Syncs drawings with the account on any page while someone is signed in. */
export function CloudSyncStarter() {
  const account = useAccount();
  const uid = account.status === "signed-in" ? account.account.uid : null;

  useEffect(() => {
    if (!uid) return;
    return startCloudSync(uid);
  }, [uid]);

  return null;
}
