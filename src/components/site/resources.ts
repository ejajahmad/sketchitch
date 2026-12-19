import { routes } from "@/lib/routes";

export interface ResourceLink {
  href: string;
  title: string;
  description: string;
}

/** The pages under "Resources" in the site nav, in menu order. */
export const RESOURCE_LINKS: readonly ResourceLink[] = [
  { href: routes.start, title: "How to start", description: "Your first drawing in five minutes" },
  { href: routes.useCases, title: "Use cases", description: "Ideas for what to sketch and how" },
  { href: routes.templates, title: "Templates", description: "Free templates, ready to edit" },
  { href: routes.mermaidLiveEditor, title: "Mermaid live editor", description: "Diagrams from code, drawn live" },
  { href: routes.docs, title: "Documentation", description: "Every feature, explained" },
];

/** Comparison and Mermaid pages, linked from page footers rather than the menu. */
export const COMPARE_LINKS: readonly ResourceLink[] = [
  { href: routes.onlineDrawingBoard, title: "Online drawing board", description: "A blank board, instantly" },
  { href: routes.mermaidToExcalidraw, title: "Mermaid to Excalidraw", description: "Turn Mermaid code into a diagram" },
  { href: routes.excalidrawAlternative, title: "Excalidraw alternative", description: "Same editor, more around it" },
  { href: routes.miroAlternative, title: "Miro alternative", description: "A lighter, free whiteboard" },
  { href: routes.drawioAlternative, title: "draw.io alternative", description: "Sketch diagrams fast" },
];
