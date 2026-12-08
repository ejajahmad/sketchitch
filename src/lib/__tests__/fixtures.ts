import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";

/** Builds a minimal element; tests only set the fields they care about. */
export function element(fields: Record<string, unknown>): ExcalidrawElement {
  return { id: crypto.randomUUID(), isDeleted: false, ...fields } as unknown as ExcalidrawElement;
}
