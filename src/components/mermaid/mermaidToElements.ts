// Browser-only: turns Mermaid code into editor elements, using Excalidraw's
// own converter. Both libraries are loaded on first use, as Mermaid is large.
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { BinaryFiles } from "@excalidraw/excalidraw/types";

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
  return {
    elements: convertToExcalidrawElements(elements, { regenerateIds: true }) as ExcalidrawElement[],
    files: files ?? {},
  };
}

/** A small SVG of the diagram for the dialog's preview. */
export async function diagramPreview(diagram: ConvertedDiagram): Promise<string> {
  const { exportToSvg } = await import("@excalidraw/excalidraw");
  const svg = await exportToSvg({
    elements: diagram.elements,
    files: diagram.files,
    appState: { exportBackground: false },
    exportPadding: 12,
    skipInliningFonts: true,
  });
  return svg.outerHTML;
}
