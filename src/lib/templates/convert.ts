// Browser-only: turns a template into real editor elements.
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import { bindArrows } from "../diagram/elements";
import { createId } from "../ids";
import type { Template } from "./index";
import { splitArrowLinks, withUniqueIds } from "./uniqueIds";

export async function templateElements(template: Template): Promise<ExcalidrawElement[]> {
  const { convertToExcalidrawElements } = await import("@excalidraw/excalidraw");
  const { skeletons, links } = splitArrowLinks(withUniqueIds(template.build(), createId().slice(0, 8)));
  // The converter can only connect arrows when it makes up new ids, which
  // would break mind-map parent links, so arrows are connected here instead.
  const elements = convertToExcalidrawElements(skeletons, { regenerateIds: false });
  return bindArrows(elements, links);
}

/** Moves elements so their middle sits at `target` (e.g. the middle of the screen). */
export function centreOn(elements: readonly ExcalidrawElement[], target: { x: number; y: number }): ExcalidrawElement[] {
  const minX = Math.min(...elements.map((e) => e.x));
  const minY = Math.min(...elements.map((e) => e.y));
  const maxX = Math.max(...elements.map((e) => e.x + e.width));
  const maxY = Math.max(...elements.map((e) => e.y + e.height));
  const dx = target.x - (minX + maxX) / 2;
  const dy = target.y - (minY + maxY) / 2;
  return elements.map((e) => ({ ...e, x: e.x + dx, y: e.y + dy }));
}

/** Renders a template preview for the picker. */
export async function templatePreview(template: Template): Promise<string> {
  const { exportToSvg } = await import("@excalidraw/excalidraw");
  const svg = await exportToSvg({
    elements: await templateElements(template),
    files: null,
    appState: { exportBackground: false },
    exportPadding: 10,
    // Fonts aren't needed for a small preview and make it much slower.
    skipInliningFonts: true,
  });
  return svg.outerHTML;
}
