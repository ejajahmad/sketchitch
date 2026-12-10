"use client";

import { useEffect } from "react";

/** Registers the offline service worker in production builds only (it would cache stale dev files). */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((error) => console.warn("Offline support unavailable:", error));
  }, []);
  return null;
}
