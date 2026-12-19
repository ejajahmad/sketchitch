"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Loading } from "@/components/ui/Loading";
import { getMostRecentScene } from "@/lib/dashboard";
import { routes } from "@/lib/routes";
import { createScene, listScenes } from "@/lib/scenes";
import { getTemplate } from "@/lib/templates";

/**
 * /app opens straight onto a canvas: the last drawing, or a new one on first visit.
 * /app?template=<id> always opens a new drawing made from that template.
 */
export function OpenLatestDrawing() {
  const router = useRouter();
  // React runs effects twice in development; without this guard a first
  // visit would create two empty drawings.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // Read here rather than with useSearchParams, so the prerendered page needs no Suspense boundary.
    const templateId = new URLSearchParams(window.location.search).get("template");
    openDrawing(templateId).then((id) => router.replace(routes.drawing(id)));
  }, [router]);

  return <Loading label="Opening canvas…" />;
}

async function openDrawing(templateId: string | null): Promise<string> {
  const template = templateId ? getTemplate(templateId) : undefined;
  if (template) {
    // Loaded on demand: converting templates needs the (large) editor package.
    const { templateElements } = await import("@/lib/templates/convert");
    const elements = await templateElements(template);
    return (await createScene({ name: template.name, content: { elements, appState: {} } })).id;
  }
  return findOrCreateDrawing();
}

async function findOrCreateDrawing(): Promise<string> {
  const latest = getMostRecentScene(await listScenes());
  return latest ? latest.id : (await createScene()).id;
}
