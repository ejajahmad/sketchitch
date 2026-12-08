import { describe, expect, it } from "vitest";
import { fileNameWithoutExtension } from "../importFile";
import { toHexColor } from "../slideExport";

describe("toHexColor", () => {
  it("strips the # and lowercases six-digit colors", () => {
    expect(toHexColor("#A1B2C3")).toBe("a1b2c3");
  });

  it("expands three-digit colors", () => {
    expect(toHexColor("#fA0")).toBe("ffaa00");
  });

  it("accepts colors without a #", () => {
    expect(toHexColor("123456")).toBe("123456");
  });

  it("falls back to white for anything else", () => {
    expect(toHexColor("transparent")).toBe("ffffff");
    expect(toHexColor("#12345")).toBe("ffffff");
  });
});

describe("fileNameWithoutExtension", () => {
  it.each([
    ["plan.excalidraw", "plan"],
    ["my.big.plan.json", "my.big.plan"],
    ["no-extension", "no-extension"],
    [".excalidraw", ""],
  ])("%s → %s", (input, expected) => {
    expect(fileNameWithoutExtension(input)).toBe(expected);
  });
});
