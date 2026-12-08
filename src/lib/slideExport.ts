// Browser-only: exports frames as PDF or PowerPoint slides.
// The PDF/PPTX libraries are loaded on demand to keep the editor bundle small.
import type {
  ExcalidrawElement,
  ExcalidrawFrameElement,
} from "@excalidraw/excalidraw/element/types";
import type { BinaryFiles } from "@excalidraw/excalidraw/types";
import { renderSlide, type RenderedImage } from "./rendering";
import { fitInside } from "./slides";

type SlideDeck = {
  name: string;
  slides: readonly ExcalidrawFrameElement[];
  elements: readonly ExcalidrawElement[];
  files: BinaryFiles;
  background: string;
};

// 16:9 page. PDF units are points; PowerPoint units are inches.
const PDF_PAGE = { width: 960, height: 540 };
const PPTX_PAGE = { width: 10, height: 5.625 };

export async function exportSlidesToPdf(deck: SlideDeck): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: [PDF_PAGE.width, PDF_PAGE.height] });
  const images = await renderAll(deck);
  images.forEach((image, index) => {
    if (index > 0) pdf.addPage([PDF_PAGE.width, PDF_PAGE.height], "landscape");
    fillBackground(pdf, deck.background);
    const box = fitInside(image, PDF_PAGE);
    pdf.addImage(image.dataUrl, "PNG", box.x, box.y, box.width, box.height);
  });
  pdf.save(`${deck.name}.pdf`);
}

export async function exportSlidesToPptx(deck: SlideDeck): Promise<void> {
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9";
  for (const image of await renderAll(deck)) {
    const slide = pptx.addSlide();
    slide.background = { color: toHexColor(deck.background) };
    const box = fitInside(image, PPTX_PAGE);
    slide.addImage({ data: image.dataUrl, x: box.x, y: box.y, w: box.width, h: box.height });
  }
  await pptx.writeFile({ fileName: `${deck.name}.pptx` });
}

function renderAll(deck: SlideDeck): Promise<RenderedImage[]> {
  const input = { elements: deck.elements, files: deck.files, background: deck.background };
  return Promise.all(deck.slides.map((frame) => renderSlide(input, frame)));
}

function fillBackground(pdf: import("jspdf").jsPDF, color: string): void {
  pdf.setFillColor(`#${toHexColor(color)}`);
  pdf.rect(0, 0, PDF_PAGE.width, PDF_PAGE.height, "F");
}

/** "#FFF" or "#ffffff" → "ffffff"; anything else (e.g. "transparent") falls back to white. */
export function toHexColor(color: string): string {
  const hex = color.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return hex;
  if (/^[0-9a-f]{3}$/.test(hex)) return [...hex].map((digit) => digit + digit).join("");
  return "ffffff";
}
