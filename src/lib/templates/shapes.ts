// Small helpers for describing template shapes. They produce Excalidraw
// "element skeletons", which the editor turns into real elements.
import type { ExcalidrawElementSkeleton } from "@excalidraw/excalidraw/data/transform";

export type Skeleton = ExcalidrawElementSkeleton;

export const COLORS = {
  ink: "#1e1e1e",
  muted: "#868e96",
  blue: "#a5d8ff",
  green: "#b2f2bb",
  yellow: "#ffec99",
  red: "#ffc9c9",
  violet: "#d0bfff",
  orange: "#ffd8a8",
  grey: "#e9ecef",
  white: "#ffffff",
} as const;

type ShapeOptions = {
  fill?: string;
  fontSize?: number;
  dashed?: boolean;
  /** Extra data kept on the element (e.g. mind-map parent). */
  customData?: Record<string, unknown>;
  align?: "left" | "center";
  /** 0–100; lets overlapping shapes (like a Venn diagram) show through. */
  opacity?: number;
};

type ShapeType = "rectangle" | "ellipse" | "diamond";

export function shape(
  type: ShapeType,
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text = "",
  options: ShapeOptions = {},
): Skeleton {
  return {
    type,
    id,
    x,
    y,
    width,
    height,
    strokeColor: COLORS.ink,
    backgroundColor: options.fill ?? "transparent",
    fillStyle: "solid",
    strokeStyle: options.dashed ? "dashed" : "solid",
    roughness: 1,
    roundness: type === "rectangle" ? { type: 3 } : null,
    customData: options.customData,
    ...(options.opacity !== undefined ? { opacity: options.opacity } : {}),
    ...(text
      ? {
          label: {
            text,
            fontSize: options.fontSize ?? 18,
            textAlign: options.align ?? "center",
            verticalAlign: options.align === "left" ? "top" : "middle",
          },
        }
      : {}),
  } as Skeleton;
}

export const box = (id: string, x: number, y: number, w: number, h: number, text = "", options?: ShapeOptions) =>
  shape("rectangle", id, x, y, w, h, text, options);

/** A sticky note: a filled square-ish box with left-aligned text. */
export const sticky = (id: string, x: number, y: number, text: string, fill: string = COLORS.yellow) =>
  shape("rectangle", id, x, y, 170, 90, text, { fill, fontSize: 16 });

export function text(id: string, x: number, y: number, value: string, fontSize = 20, color: string = COLORS.ink): Skeleton {
  return { type: "text", id, x, y, text: value, fontSize, strokeColor: color } as Skeleton;
}

export function arrow(id: string, from: string, to: string, label?: string): Skeleton {
  return {
    type: "arrow",
    id,
    // The editor recalculates the position from the shapes it connects.
    x: 0,
    y: 0,
    strokeColor: COLORS.ink,
    start: { id: from },
    end: { id: to },
    ...(label ? { label: { text: label, fontSize: 16 } } : {}),
  } as Skeleton;
}

export function line(id: string, points: [number, number][], options: { x: number; y: number; color?: string }): Skeleton {
  return {
    type: "line",
    id,
    x: options.x,
    y: options.y,
    points,
    strokeColor: options.color ?? COLORS.ink,
  } as Skeleton;
}
