import { describe, expect, it } from "vitest";
import { shouldLoadTagManager, tagManagerSnippet } from "../analytics";

describe("shouldLoadTagManager", () => {
  it("loads on public and app pages in production", () => {
    for (const path of ["/", "/docs", "/app", "/drawings"]) {
      expect(shouldLoadTagManager(path, "production")).toBe(true);
    }
  });

  it("never loads on the shared viewer, whose URL holds the drawing", () => {
    expect(shouldLoadTagManager("/view", "production")).toBe(false);
    expect(shouldLoadTagManager("/view/anything", "production")).toBe(false);
  });

  it("doesn't confuse a page that only starts with the same letters", () => {
    expect(shouldLoadTagManager("/viewer-guide", "production")).toBe(true);
  });

  it("stays off outside production and when the path is unknown", () => {
    expect(shouldLoadTagManager("/", "development")).toBe(false);
    expect(shouldLoadTagManager("/", undefined)).toBe(false);
    expect(shouldLoadTagManager(null, "production")).toBe(false);
  });
});

describe("tagManagerSnippet", () => {
  it("loads the given container from Google", () => {
    const snippet = tagManagerSnippet("GTM-N5795P63");
    expect(snippet).toContain("https://www.googletagmanager.com/gtm.js?id=");
    expect(snippet).toContain('"GTM-N5795P63"');
  });

  it("quotes the id so it can't break out of the script", () => {
    expect(tagManagerSnippet('x");alert(1);("')).toContain('"x\\");alert(1);(\\""');
  });
});
