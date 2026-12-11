import { describe, expect, it } from "vitest";
import { shouldLoadAnalytics, tagManagerSnippet } from "../analytics";

describe("shouldLoadAnalytics", () => {
  it("loads on public and app pages in production", () => {
    for (const path of ["/", "/docs", "/app", "/drawings"]) {
      expect(shouldLoadAnalytics(path, "production")).toBe(true);
    }
  });

  it("never loads on the shared viewer, whose URL holds the drawing", () => {
    expect(shouldLoadAnalytics("/view", "production")).toBe(false);
    expect(shouldLoadAnalytics("/view/anything", "production")).toBe(false);
  });

  it("never loads on invite links or sign-in links, which hold a secret", () => {
    expect(shouldLoadAnalytics("/join", "production")).toBe(false);
    expect(shouldLoadAnalytics("/signin/finish", "production")).toBe(false);
  });

  it("doesn't confuse a page that only starts with the same letters", () => {
    expect(shouldLoadAnalytics("/viewer-guide", "production")).toBe(true);
  });

  it("stays off outside production and when the path is unknown", () => {
    expect(shouldLoadAnalytics("/", "development")).toBe(false);
    expect(shouldLoadAnalytics("/", undefined)).toBe(false);
    expect(shouldLoadAnalytics(null, "production")).toBe(false);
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
