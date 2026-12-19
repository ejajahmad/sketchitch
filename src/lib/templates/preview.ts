// Draws a template as a hand-drawn SVG without the editor, so template pages
// can show a real picture in their HTML (rendered on the server, no browser
// needed). It uses roughjs, the library the editor draws with, and follows the
// same positions as the template, so the picture matches what opens.

import rough from "roughjs";
import type { Options } from "roughjs/bin/core";
import { COLORS, type Skeleton } from "./shapes";
import type { Template } from "./index";

/** The font family the preview's text uses; declared in globals.css. */
export const PREVIEW_FONT = "Excalifont";

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

type ShapeKind = "rectangle" | "ellipse" | "diamond";

interface Label {
  text: string;
  fontSize?: number;
  textAlign?: "left" | "center";
  verticalAlign?: "top" | "middle";
}

/** The fields of a template skeleton the preview reads. */
type Element = Skeleton & {
  id: string;
  type: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  backgroundColor?: string;
  strokeColor?: string;
  strokeStyle?: string;
  opacity?: number;
  text?: string;
  fontSize?: number;
  points?: [number, number][];
  label?: Label;
  start?: { id: string };
  end?: { id: string };
};

const LINE_HEIGHT = 1.25;
/** The hand-drawn font runs wide; used only to estimate free text's bounds. */
const CHAR_WIDTH = 0.6;
const PADDING = 24;

export function templatePreviewSvg(template: Template, { title }: { title?: string } = {}): string {
  const elements = template.build() as Element[];
  const shapes = new Map<string, Element>(elements.filter(isShape).map((element) => [element.id, element]));
  const generator = rough.generator();
  const parts: string[] = [];

  for (const element of elements) {
    const options = roughOptions(element);
    if (isShape(element)) {
      parts.push(group(element, drawShape(generator, element, options)));
      if (element.label?.text) parts.push(labelText(element.label, element as Rect));
    } else if (element.type === "line" && element.points) {
      const points = element.points.map(([px, py]) => [element.x + px, element.y + py] as [number, number]);
      parts.push(group(element, paths(generator.toPaths(generator.linearPath(points, options)))));
    } else if (element.type === "text" && element.text) {
      parts.push(freeText(element));
    } else if (element.type === "arrow" && element.start && element.end) {
      const from = shapes.get(element.start.id);
      const to = shapes.get(element.end.id);
      if (from && to) parts.push(drawArrow(generator, element, from, to, options));
    }
  }

  const bounds = sceneBounds(elements);
  const viewBox = [
    bounds.x - PADDING,
    bounds.y - PADDING,
    bounds.width + PADDING * 2,
    bounds.height + PADDING * 2,
  ].map(round);
  const label = escapeXml(title ?? `${template.name} template`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.join(" ")}" role="img" aria-label="${label}"><title>${label}</title>${parts.join("")}</svg>`;
}

function isShape(element: Element): boolean {
  return element.type === "rectangle" || element.type === "ellipse" || element.type === "diamond";
}

/** A stable seed per element, so every build draws the same wobbles. */
function seedFor(id: string): number {
  let hash = 7;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 2_147_483_647;
  return hash || 1;
}

function roughOptions(element: Element): Options {
  const fill = element.backgroundColor && element.backgroundColor !== "transparent" ? element.backgroundColor : undefined;
  return {
    seed: seedFor(element.id),
    roughness: 1,
    bowing: 1,
    stroke: element.strokeColor ?? COLORS.ink,
    strokeWidth: 1.6,
    fill,
    fillStyle: "solid",
    strokeLineDash: element.strokeStyle === "dashed" ? [10, 8] : undefined,
  };
}

function drawShape(generator: ReturnType<typeof rough.generator>, element: Element, options: Options): string {
  const { x, y } = element;
  const width = element.width ?? 0;
  const height = element.height ?? 0;
  const kind = element.type as ShapeKind;
  if (kind === "ellipse") {
    return paths(generator.toPaths(generator.ellipse(x + width / 2, y + height / 2, width, height, options)));
  }
  if (kind === "diamond") {
    const points: [number, number][] = [
      [x + width / 2, y],
      [x + width, y + height / 2],
      [x + width / 2, y + height],
      [x, y + height / 2],
    ];
    return paths(generator.toPaths(generator.polygon(points, options)));
  }
  return paths(generator.toPaths(generator.path(roundedRect(x, y, width, height), options)));
}

function roundedRect(x: number, y: number, width: number, height: number): string {
  const r = Math.min(16, width / 4, height / 4);
  return [
    `M${x + r} ${y}`,
    `L${x + width - r} ${y}`,
    `Q${x + width} ${y} ${x + width} ${y + r}`,
    `L${x + width} ${y + height - r}`,
    `Q${x + width} ${y + height} ${x + width - r} ${y + height}`,
    `L${x + r} ${y + height}`,
    `Q${x} ${y + height} ${x} ${y + height - r}`,
    `L${x} ${y + r}`,
    `Q${x} ${y} ${x + r} ${y}`,
    "Z",
  ].join(" ");
}

function drawArrow(
  generator: ReturnType<typeof rough.generator>,
  element: Element,
  from: Element,
  to: Element,
  options: Options,
): string {
  const a = centre(from as Rect);
  const b = centre(to as Rect);
  const start = edgePoint(from, b);
  const end = edgePoint(to, a);
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const head = 14;
  const wing = (offset: number): [number, number] => [
    end.x - head * Math.cos(angle + offset),
    end.y - head * Math.sin(angle + offset),
  ];
  const drawn = [
    paths(generator.toPaths(generator.line(start.x, start.y, end.x, end.y, options))),
    paths(generator.toPaths(generator.linearPath([wing(0.45), [end.x, end.y], wing(-0.45)], options))),
  ];
  if (element.label?.text) {
    const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    const fontSize = element.label.fontSize ?? 16;
    const width = element.label.text.length * fontSize * CHAR_WIDTH + 10;
    drawn.push(
      `<rect x="${round(mid.x - width / 2)}" y="${round(mid.y - fontSize * 0.75)}" width="${round(width)}" height="${round(fontSize * 1.5)}" rx="6" fill="#ffffff"/>`,
      textLines(element.label.text, mid.x, mid.y, fontSize, "middle", "middle"),
    );
  }
  return drawn.join("");
}

function centre(rect: Rect): { x: number; y: number } {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

/** Where the line from a shape's centre towards `target` leaves the shape. */
function edgePoint(shape: Element, target: { x: number; y: number }): { x: number; y: number } {
  const rect = shape as Rect;
  const c = centre(rect);
  const dx = target.x - c.x;
  const dy = target.y - c.y;
  if (dx === 0 && dy === 0) return c;
  const halfW = rect.width / 2;
  const halfH = rect.height / 2;
  let scale: number;
  if (shape.type === "ellipse") {
    scale = 1 / Math.sqrt((dx * dx) / (halfW * halfW) + (dy * dy) / (halfH * halfH));
  } else if (shape.type === "diamond") {
    scale = 1 / (Math.abs(dx) / halfW + Math.abs(dy) / halfH);
  } else {
    scale = Math.min(Math.abs(halfW / dx || Infinity), Math.abs(halfH / dy || Infinity));
  }
  // A small gap, as the editor leaves between an arrow and its shape.
  const gap = 4 / Math.hypot(dx, dy);
  return { x: c.x + dx * (scale + gap), y: c.y + dy * (scale + gap) };
}

function labelText(label: Label, rect: Rect): string {
  const fontSize = label.fontSize ?? 18;
  if (label.textAlign === "left") {
    return textLines(label.text, rect.x + 12, rect.y + 10, fontSize, "start", "top");
  }
  const c = centre(rect);
  return textLines(label.text, c.x, c.y, fontSize, "middle", "middle");
}

function freeText(element: Element): string {
  const fontSize = element.fontSize ?? 20;
  return textLines(element.text ?? "", element.x, element.y, fontSize, "start", "top", element.strokeColor);
}

function textLines(
  text: string,
  x: number,
  y: number,
  fontSize: number,
  anchor: "start" | "middle",
  vertical: "top" | "middle",
  color: string = COLORS.ink,
): string {
  const lines = text.split("\n");
  const lineHeight = fontSize * LINE_HEIGHT;
  const blockTop = vertical === "middle" ? y - (lines.length * lineHeight) / 2 : y;
  const tspans = lines
    .map((line, index) => {
      const baseline = blockTop + lineHeight * index + lineHeight * 0.78;
      return `<tspan x="${round(x)}" y="${round(baseline)}">${escapeXml(line || " ")}</tspan>`;
    })
    .join("");
  return `<text font-family="${PREVIEW_FONT}, 'Comic Sans MS', cursive" font-size="${fontSize}" fill="${color}" text-anchor="${anchor}">${tspans}</text>`;
}

function paths(infos: { d: string; stroke: string; strokeWidth: number; fill?: string }[]): string {
  return infos
    .map(
      (info) =>
        `<path d="${info.d}" stroke="${info.stroke}" stroke-width="${info.strokeWidth}" fill="${info.fill ?? "none"}" stroke-linecap="round" stroke-linejoin="round"/>`,
    )
    .join("");
}

function group(element: Element, content: string): string {
  return element.opacity !== undefined && element.opacity < 100
    ? `<g opacity="${element.opacity / 100}">${content}</g>`
    : content;
}

function sceneBounds(elements: readonly Element[]): Rect {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const include = (x: number, y: number) => {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  };
  for (const element of elements) {
    if (isShape(element)) {
      include(element.x, element.y);
      include(element.x + (element.width ?? 0), element.y + (element.height ?? 0));
    } else if (element.type === "line" && element.points) {
      for (const [px, py] of element.points) include(element.x + px, element.y + py);
    } else if (element.type === "text" && element.text) {
      const fontSize = element.fontSize ?? 20;
      const lines = element.text.split("\n");
      const width = Math.max(...lines.map((line) => line.length)) * fontSize * CHAR_WIDTH;
      include(element.x, element.y);
      include(element.x + width, element.y + lines.length * fontSize * LINE_HEIGHT);
    }
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function escapeXml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}
