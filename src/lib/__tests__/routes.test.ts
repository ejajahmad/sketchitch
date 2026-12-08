import { describe, expect, it } from "vitest";
import { routes } from "../routes";

describe("routes", () => {
  it("puts each drawing under the app", () => {
    expect(routes.drawing("abc")).toBe("/app/abc");
  });
});
