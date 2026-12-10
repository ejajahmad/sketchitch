"use client";

import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { useEffect } from "react";
import { addMindMapIdea, isMindMapIdea } from "./canvasActions";

/**
 * Tab adds a child idea and Enter adds a sibling, from a selected idea or
 * while typing in one; the new idea opens for typing. On mind-map ideas this
 * always works. Mind-map mode also lets any shape (or an empty canvas) start a map.
 */
export function useMindMapKeys(api: ExcalidrawImperativeAPI | null, mode: boolean): void {
  useEffect(() => {
    if (!api) return;

    const addAndEdit = (kind: "child" | "sibling", fromId?: string) => {
      const id = addMindMapIdea(api, kind, fromId);
      if (id) startTyping(api, id);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" && event.key !== "Enter") return;
      if (event.shiftKey || event.altKey || event.metaKey || event.ctrlKey || event.isComposing) return;
      const kind = event.key === "Tab" ? "child" : "sibling";
      const target = event.target as HTMLElement | null;

      if (isEditorTextBox(target)) {
        const editing = api.getAppState().editingTextElement;
        const containerId = editing?.type === "text" ? editing.containerId : null;
        if (!containerId) return; // free-standing text: leave Tab/Enter alone
        if (!mode && !isMindMapIdea(api, containerId)) return;
        stop(event);
        target.blur(); // finishes editing and saves the label
        // Let the editor apply the label before laying out around it.
        setTimeout(() => addAndEdit(kind, containerId), 30);
        return;
      }
      if (isOtherTypingField(target)) return;
      if (!mode && !isMindMapIdea(api)) return;
      stop(event);
      addAndEdit(kind);
    };

    // Capture phase, so this runs before the editor's own shortcuts.
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [api, mode]);
}

function stop(event: KeyboardEvent) {
  event.preventDefault();
  event.stopPropagation();
}

function isEditorTextBox(element: HTMLElement | null): element is HTMLTextAreaElement {
  return element instanceof HTMLTextAreaElement && element.classList.contains("excalidraw-wysiwyg");
}

function isOtherTypingField(element: HTMLElement | null): boolean {
  if (!element) return false;
  return element.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName);
}

/**
 * Opens the new idea's label for typing. The editor has no API for this, so
 * we double-click the shape, as a person would (scrolling to it if needed).
 */
function startTyping(api: ExcalidrawImperativeAPI, id: string) {
  const idea = api.getSceneElements().find((element) => element.id === id);
  if (!idea) return;
  if (!isOnScreen(api, idea)) api.scrollToContent(idea, { animate: false });
  setTimeout(() => {
    const { scrollX, scrollY, zoom, offsetLeft, offsetTop } = api.getAppState();
    const clientX = (idea.x + idea.width / 2 + scrollX) * zoom.value + offsetLeft;
    const clientY = (idea.y + idea.height / 2 + scrollY) * zoom.value + offsetTop;
    const canvas = document.querySelector("canvas.excalidraw__canvas.interactive");
    canvas?.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true, clientX, clientY, view: window }));
  }, 30);
}

function isOnScreen(api: ExcalidrawImperativeAPI, box: { x: number; y: number; width: number; height: number }) {
  const { scrollX, scrollY, zoom, width, height } = api.getAppState();
  const left = (box.x + scrollX) * zoom.value;
  const top = (box.y + scrollY) * zoom.value;
  return left >= 0 && top >= 0 && left + box.width * zoom.value <= width && top + box.height * zoom.value <= height;
}
