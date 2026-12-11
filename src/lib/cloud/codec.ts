// Packing drawings and images for Firestore. Documents are capped at 1 MB
// and can't hold nested arrays (which Excalidraw's point lists are), so
// values are stored as compressed text, split into parts when large.
import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";
import { fromBase64Url, toBase64Url } from "../base64url";

/** Comfortably under Firestore's 1 MiB document limit, leaving room for other fields. */
export const MAX_PART_LENGTH = 900_000;

export function packValue(value: unknown): string {
  return toBase64Url(deflateSync(strToU8(JSON.stringify(value)), { level: 6 }));
}

export function unpackValue<T>(packed: string): T {
  return JSON.parse(strFromU8(inflateSync(fromBase64Url(packed)))) as T;
}

/** Splits text into parts no longer than `size`. Empty text is one empty part, so there's always something to store. */
export function splitIntoParts(text: string, size: number = MAX_PART_LENGTH): string[] {
  if (size <= 0) throw new Error("Part size must be positive");
  if (text.length === 0) return [""];
  const parts: string[] = [];
  for (let start = 0; start < text.length; start += size) parts.push(text.slice(start, start + size));
  return parts;
}

export function joinParts(parts: readonly string[]): string {
  return parts.join("");
}
