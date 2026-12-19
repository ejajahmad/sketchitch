import { describe, expect, it } from "vitest";
import { mermaidHash, readMermaidHash } from "../mermaidLink";

describe("mermaid links", () => {
  it("round-trips code, including non-Latin text", () => {
    const code = 'flowchart TD\n  A["Café Ω 日本"] --> B';
    expect(readMermaidHash(mermaidHash(code))).toBe(code);
  });

  it("keeps the hash URL-safe", () => {
    expect(mermaidHash("graph TD\n A-->B")).toMatch(/^#code=[A-Za-z0-9_-]+$/);
  });

  it("ignores hashes without code or with damaged code", () => {
    expect(readMermaidHash("#d=1.abc")).toBeNull();
    expect(readMermaidHash("")).toBeNull();
    expect(readMermaidHash("#code=%%%")).toBeNull();
  });
});
