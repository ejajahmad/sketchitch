import { describe, expect, it } from "vitest";
import { RESOURCE_LINKS } from "../../components/site/resources";
import { routes } from "../routes";

describe("resources menu", () => {
  it("links to the help pages and tools, in order", () => {
    expect(RESOURCE_LINKS.map((link) => link.href)).toEqual([
      routes.start,
      routes.useCases,
      routes.templates,
      routes.mermaidLiveEditor,
      routes.docs,
    ]);
  });

  it("gives every link a title and a description", () => {
    for (const link of RESOURCE_LINKS) {
      expect(link.title.trim()).not.toBe("");
      expect(link.description.trim()).not.toBe("");
    }
  });
});
