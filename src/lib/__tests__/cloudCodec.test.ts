import { describe, expect, it } from "vitest";
import { joinParts, packValue, splitIntoParts, unpackValue } from "../cloud/codec";

describe("packValue / unpackValue", () => {
  it("round-trips nested data, including the nested arrays Firestore can't store", () => {
    const value = { elements: [{ id: "a", points: [[0, 0], [10, 5]] }], appState: { zoom: { value: 1 } } };
    expect(unpackValue(packValue(value))).toEqual(value);
  });

  it("produces URL-safe text", () => {
    expect(packValue({ text: "é".repeat(500) })).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("compresses repetitive drawings", () => {
    const value = Array.from({ length: 500 }, (_, index) => ({ type: "rectangle", x: index }));
    expect(packValue(value).length).toBeLessThan(JSON.stringify(value).length / 3);
  });
});

describe("splitIntoParts / joinParts", () => {
  it("splits into parts no longer than the size and joins back", () => {
    const parts = splitIntoParts("abcdefg", 3);
    expect(parts).toEqual(["abc", "def", "g"]);
    expect(joinParts(parts)).toBe("abcdefg");
  });

  it("keeps short text in one part", () => {
    expect(splitIntoParts("abc", 10)).toEqual(["abc"]);
  });

  it("stores empty text as one empty part", () => {
    expect(splitIntoParts("", 10)).toEqual([""]);
  });

  it("rejects a part size that would never finish", () => {
    expect(() => splitIntoParts("abc", 0)).toThrow();
  });
});
