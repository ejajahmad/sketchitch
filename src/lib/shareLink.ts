// Links that carry the drawing itself: the drawing is compressed into the
// part of the URL after "#", which browsers never send to a server.
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { BinaryFiles } from "@excalidraw/excalidraw/types";
import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";
import { routes } from "./routes";

export type SharedDrawing = {
  name: string;
  elements: readonly ExcalidrawElement[];
  background: string;
  files: BinaryFiles;
};

const FORMAT = "1";
const HASH_KEY = "d=";

/** Links longer than this may be cut off by chat apps and email. */
export const LONG_LINK = 8_000;
/** Browsers start refusing URLs around here. */
export const MAX_LINK = 1_900_000;

export function encodeDrawing(drawing: SharedDrawing): string {
  const json = JSON.stringify({
    n: drawing.name,
    e: drawing.elements.filter((element) => !element.isDeleted),
    b: drawing.background,
    f: drawing.files,
  });
  return `${FORMAT}.${toBase64Url(deflateSync(strToU8(json), { level: 9 }))}`;
}

/** Returns null for anything that isn't a drawing made by encodeDrawing. */
export function decodeDrawing(encoded: string): SharedDrawing | null {
  const [format, payload] = encoded.split(".", 2);
  if (format !== FORMAT || !payload) return null;
  try {
    const data = JSON.parse(strFromU8(inflateSync(fromBase64Url(payload))));
    if (!Array.isArray(data.e)) return null;
    return {
      name: typeof data.n === "string" ? data.n : "Shared drawing",
      elements: data.e,
      background: typeof data.b === "string" ? data.b : "#ffffff",
      files: typeof data.f === "object" && data.f ? data.f : {},
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(origin: string, drawing: SharedDrawing, options: { embed?: boolean } = {}): string {
  const query = options.embed ? "?embed=1" : "";
  return `${origin}${routes.view}${query}#${HASH_KEY}${encodeDrawing(drawing)}`;
}

/** Reads the drawing from a location hash like "#d=1.abc…". */
export function readShareHash(hash: string): SharedDrawing | null {
  const value = hash.replace(/^#/, "");
  return value.startsWith(HASH_KEY) ? decodeDrawing(value.slice(HASH_KEY.length)) : null;
}

export function embedCode(url: string, title: string, size = { width: 800, height: 500 }): string {
  const safeTitle = title.replace(/[&"<>]/g, (char) => `&#${char.charCodeAt(0)};`);
  return `<iframe src="${url.replace(/"/g, "%22")}" title="${safeTitle}" width="${size.width}" height="${size.height}" style="border:1px solid #ddd;border-radius:8px" loading="lazy"></iframe>`;
}

// base64url: like base64, but safe in URLs (no "+", "/" or "=").
function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000; // avoid call-stack limits on large drawings
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array {
  const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}
