"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Loading } from "@/components/ui/Loading";
import { getMostRecentScene } from "@/lib/dashboard";
import { routes } from "@/lib/routes";
import { createScene, listScenes } from "@/lib/scenes";

/** /app opens straight onto a canvas: the last drawing, or a new one on first visit. */
export function OpenLatestDrawing() {
  const router = useRouter();
  // React runs effects twice in development; without this guard a first
  // visit would create two empty drawings.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    findOrCreateDrawing().then((id) => router.replace(routes.drawing(id)));
  }, [router]);

  return <Loading label="Opening canvas…" />;
}

async function findOrCreateDrawing(): Promise<string> {
  const latest = getMostRecentScene(await listScenes());
  return latest ? latest.id : (await createScene()).id;
}
