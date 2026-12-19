// Browser-only: makes sure the hand-drawn font is loaded before text is measured.
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";

/**
 * Text is sized by measuring it in the hand-drawn font. Outside the editor (or
 * before it has drawn any text) that font isn't loaded yet, so labels get the
 * fallback font's widths and stay wrong for good. Exporting makes Excalidraw
 * load exactly the glyphs these elements use; measure again afterwards.
 */
export async function loadFontsFor(elements: readonly ExcalidrawElement[]): Promise<void> {
  const { exportToCanvas } = await import("@excalidraw/excalidraw");
  await exportToCanvas({ elements, files: null, getDimensions: () => ({ width: 1, height: 1, scale: 1 }) });
}
