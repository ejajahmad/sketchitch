// Browser-only: turns Mermaid code into editor elements, using Excalidraw's
// own converter. Both libraries are loaded on first use, as Mermaid is large.
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { BinaryFiles } from "@excalidraw/excalidraw/types";
import { loadFontsFor } from "@/lib/editorFonts";

export interface ConvertedDiagram {
  elements: ExcalidrawElement[];
  /** Pictures, for diagram types that can't become shapes. */
  files: BinaryFiles;
}

export async function mermaidToElements(code: string): Promise<ConvertedDiagram> {
  const [{ parseMermaidToExcalidraw }, { convertToExcalidrawElements }] = await Promise.all([
    import("@excalidraw/mermaid-to-excalidraw"),
    import("@excalidraw/excalidraw"),
  ]);
  const { elements, files } = await parseMermaidToExcalidraw(code);
  const convert = () => convertToExcalidrawElements(elements, { regenerateIds: true }) as ExcalidrawElement[];
  // Labels are sized in the hand-drawn font, so load it and measure again.
  await loadFontsFor(convert());
  return { elements: convert(), files: files ?? {} };
}

/**
 * An SVG of the diagram. Previews skip embedding the font (much faster); pass
 * inlineFonts for a file people download, so it looks right anywhere.
 */
export async function diagramPreview(
  diagram: ConvertedDiagram,
  { inlineFonts = false }: { inlineFonts?: boolean } = {},
): Promise<string> {
  const { exportToSvg } = await import("@excalidraw/excalidraw");
  const svg = await exportToSvg({
    elements: diagram.elements,
    files: diagram.files,
    appState: { exportBackground: false },
    exportPadding: 12,
    skipInliningFonts: !inlineFonts,
  });
  return svg.outerHTML;
}
