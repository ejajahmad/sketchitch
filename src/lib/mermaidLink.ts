// Shareable Mermaid editor links: the code travels in the "#" part of the
// URL, which browsers never send to a server.

import { fromBase64Url, toBase64Url } from "./base64url";

const KEY = "code=";

export function mermaidHash(code: string): string {
  return `#${KEY}${toBase64Url(new TextEncoder().encode(code))}`;
}

/** The code in a hash like "#code=…", or null if there is none or it's damaged. */
export function readMermaidHash(hash: string): string | null {
  const value = hash.replace(/^#/, "");
  if (!value.startsWith(KEY)) return null;
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(fromBase64Url(value.slice(KEY.length)));
  } catch {
    return null;
  }
}
