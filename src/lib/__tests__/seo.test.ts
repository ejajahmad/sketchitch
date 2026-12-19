import { describe, expect, it } from "vitest";
import { HOME_FAQ } from "../faq";
import { ALL_GUIDES, findGuide } from "../guides";
import { routes } from "../routes";
import {
  PUBLIC_PAGES,
  SITE_URL,
  absoluteUrl,
  breadcrumbJsonLd,
  homeJsonLd,
  publicPageMetadata,
  robotsRules,
  serializeJsonLd,
  sitemapEntries,
} from "../seo";

describe("sitemap", () => {
  it("lists every public page with an absolute URL on the real site", () => {
    expect(sitemapEntries().map((entry) => entry.url)).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/start`,
      `${SITE_URL}/use-cases`,
      `${SITE_URL}/templates`,
      `${SITE_URL}/docs`,
      `${SITE_URL}/use-cases/mind-map-maker`,
      `${SITE_URL}/use-cases/flowchart-maker`,
      `${SITE_URL}/use-cases/architecture-diagram-tool`,
      `${SITE_URL}/use-cases/wireframe-tool`,
      `${SITE_URL}/use-cases/retrospective-board`,
      `${SITE_URL}/mermaid-to-excalidraw`,
      `${SITE_URL}/excalidraw-alternative`,
      `${SITE_URL}/miro-alternative`,
      `${SITE_URL}/drawio-alternative`,
      ...[
        "flowchart",
        "mind-map",
        "org-chart",
        "kanban-board",
        "retrospective",
        "swot-analysis",
        "user-journey-map",
        "wireframe",
        "architecture-diagram",
        "venn-diagram",
        "fishbone-diagram",
        "concept-map",
        "gantt-chart",
      ].map((slug) => `${SITE_URL}/templates/${slug}`),
      `${SITE_URL}/mermaid-live-editor`,
      ...["sequence-diagram", "er-diagram", "class-diagram", "gantt-chart"].map(
        (slug) => `${SITE_URL}/mermaid-live-editor/${slug}`,
      ),
      `${SITE_URL}/online-drawing-board`,
    ]);
  });

  it("gives every page a real last-modified date", () => {
    for (const entry of sitemapEntries()) {
      expect(entry.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(String(entry.lastModified)))).toBe(false);
    }
  });

  it("leaves out the private app pages", () => {
    const urls = sitemapEntries().map((entry) => entry.url);
    for (const path of [routes.app, routes.drawings, routes.view, routes.presenter]) {
      expect(urls).not.toContain(absoluteUrl(path));
    }
  });
});

describe("robots", () => {
  it("allows crawling and points to the sitemap", () => {
    const robots = robotsRules();
    expect(robots.rules).toEqual({ userAgent: "*", allow: "/" });
    expect(robots.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("page metadata", () => {
  it("gives each public page a canonical link to itself", () => {
    for (const page of PUBLIC_PAGES) {
      expect(publicPageMetadata(page.path).alternates?.canonical).toBe(page.path);
    }
  });

  it("uses the home title as is, so the template doesn't add the name twice", () => {
    expect(publicPageMetadata(routes.home).title).toEqual({ absolute: PUBLIC_PAGES[0].title });
  });

  it("adds the site name to share titles of other pages", () => {
    const metadata = publicPageMetadata(routes.docs);
    expect(metadata.title).toBe("Documentation");
    expect(metadata.openGraph?.title).toBe("Documentation · sketchitch.space");
  });

  it("keeps descriptions short enough not to be cut off in results", () => {
    for (const page of PUBLIC_PAGES) {
      expect(page.description.length).toBeGreaterThan(50);
      expect(page.description.length).toBeLessThanOrEqual(160);
    }
  });

  it("refuses a path that isn't a public page", () => {
    expect(() => publicPageMetadata(routes.app)).toThrow();
  });
});

describe("structured data", () => {
  it("describes the app as free", () => {
    const graph = homeJsonLd()["@graph"] as Record<string, unknown>[];
    const app = graph.find((node) => node["@type"] === "WebApplication");
    expect(app?.isAccessibleForFree).toBe(true);
    expect(app?.offers).toMatchObject({ price: "0" });
  });

  it("builds a two-step breadcrumb ending at the page", () => {
    const items = breadcrumbJsonLd(routes.useCases).itemListElement as Record<string, unknown>[];
    expect(items.map((item) => item.item)).toEqual([SITE_URL, `${SITE_URL}/use-cases`]);
  });

  it("adds the parent page to a use case's breadcrumb", () => {
    const items = breadcrumbJsonLd(routes.useCase("flowchart-maker")).itemListElement as Record<string, unknown>[];
    expect(items.map((item) => item.item)).toEqual([
      SITE_URL,
      `${SITE_URL}/use-cases`,
      `${SITE_URL}/use-cases/flowchart-maker`,
    ]);
  });

  it("answers the home page's questions in FAQ structured data", () => {
    const graph = homeJsonLd()["@graph"] as Record<string, unknown>[];
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    expect((faq?.mainEntity as unknown[]).length).toBe(HOME_FAQ.length);
  });

  it("links every guide only to guides that exist", () => {
    for (const guide of ALL_GUIDES) {
      for (const path of guide.related) expect(findGuide(path), `${guide.path} -> ${path}`).toBeDefined();
    }
  });

  it("escapes < so the JSON can't close its script tag", () => {
    const json = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json).name).toBe("</script><script>alert(1)</script>");
  });
});

describe("credit", () => {
  it("names the author in the app's structured data", () => {
    const graph = homeJsonLd()["@graph"] as Record<string, unknown>[];
    const app = graph.find((node) => node["@type"] === "WebApplication");
    expect(app?.author).toEqual({ "@type": "Person", name: "Ejaj Ahmad", url: "https://github.com/ejajahmad" });
  });
});
