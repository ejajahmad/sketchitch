// Browser-only: turns drawings and slides into images.
import type {
  ExcalidrawElement,
  ExcalidrawFrameElement,
} from "@excalidraw/excalidraw/element/types";
import type { BinaryFiles } from "@excalidraw/excalidraw/types";

export type RenderedImage = { dataUrl: string; width: number; height: number };

type RenderInput = {
  elements: readonly ExcalidrawElement[];
  files: BinaryFiles;
  background: string;
};

export async function renderSlide(
  input: RenderInput,
  frame: ExcalidrawFrameElement,
): Promise<RenderedImage> {
  return renderPng(input, { exportingFrame: frame, exportPadding: 0 });
}

const THUMBNAIL_SIZE = 320;

export async function renderThumbnail(input: RenderInput): Promise<string | null> {
  if (!input.elements.some((element) => !element.isDeleted)) return null;
  const image = await renderPng(input, { maxWidthOrHeight: THUMBNAIL_SIZE });
  return image.dataUrl;
}

async function renderPng(
  { elements, files, background }: RenderInput,
  options: {
    exportingFrame?: ExcalidrawFrameElement;
    exportPadding?: number;
    maxWidthOrHeight?: number;
  },
): Promise<RenderedImage> {
  const { exportToBlob } = await import("@excalidraw/excalidraw");
  const blob = await exportToBlob({
    elements: elements.filter((element) => !element.isDeleted),
    files,
    appState: { exportBackground: true, viewBackgroundColor: background },
    mimeType: "image/png",
    ...options,
  });
  const bitmap = await createImageBitmap(blob);
  const size = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return { dataUrl: await blobToDataUrl(blob), ...size };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
