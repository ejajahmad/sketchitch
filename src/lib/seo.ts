// Everything search engines and link previews read: page titles and
// descriptions, canonical URLs, the sitemap list and structured data.

import type { Metadata, MetadataRoute } from "next";
import { APP_NAME, AUTHOR_NAME, AUTHOR_URL, REPO_URL, SITE_URL } from "./config";
import { HOME_FAQ, type FaqItem } from "./faq";
import { ALL_GUIDES } from "./guides";
import { routes } from "./routes";

export { SITE_URL };

export const HOME_TITLE = `${APP_NAME}: free online whiteboard for hand-drawn diagrams`;
export const HOME_DESCRIPTION =
  "Sketch diagrams, mind maps and slides in a hand-drawn style. Free, no sign-up, works offline, with optional sync and live collaboration.";

interface PublicPage {
  path: string;
  /** Short title; the layout's template adds the site name. */
  title: string;
  description: string;
  priority: number;
  /** When the page's content last changed (YYYY-MM-DD). Update it with the copy, not on every deploy. */
  lastModified: string;
  /** A parent page for the breadcrumb trail, if it sits under one. */
  parent?: string;
}

const SITE_PAGES: readonly PublicPage[] = [
  { path: routes.home, title: HOME_TITLE, description: HOME_DESCRIPTION, priority: 1, lastModified: "2026-12-19" },
  {
    path: routes.start,
    title: "How to start",
    description: "Make your first drawing, present it and share it in a few minutes. No sign-up or install needed.",
    priority: 0.8,
    lastModified: "2026-12-19",
  },
  {
    path: routes.useCases,
    title: "Use cases",
    description:
      "Mind maps, flowcharts, architecture diagrams, wireframes, retros, roadmaps and more, with the quickest way to start each one.",
    priority: 0.8,
    lastModified: "2026-12-19",
  },
  {
    path: routes.templates,
    title: "Free diagram templates",
    description:
      "Free templates for flowcharts, mind maps, org charts, retros, SWOT, Venn, fishbone and Gantt charts. Open any of them in your browser.",
    priority: 0.8,
    lastModified: "2026-12-19",
  },
  {
    path: routes.docs,
    title: "Documentation",
    description:
      "How every feature works: canvas, shortcuts, templates, Mermaid, mind maps, presenting, exporting, sharing and backups.",
    priority: 0.7,
    lastModified: "2026-12-11",
  },
];

/** Use-case, Mermaid and comparison pages (see guides.ts). */
const GUIDE_PAGES: readonly PublicPage[] = ALL_GUIDES.map((guide) => ({
  path: guide.path,
  title: guide.title,
  description: guide.description,
  priority: guide.kind === "comparison" ? 0.6 : 0.7,
  lastModified: guide.lastModified,
  parent: guide.kind === "use-case" ? routes.useCases : guide.kind === "template" ? routes.templates : undefined,
}));

/** Pages worth finding in search. App pages hold private drawings and stay out. */
export const PUBLIC_PAGES: readonly PublicPage[] = [...SITE_PAGES, ...GUIDE_PAGES];

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

function findPublicPage(path: string): PublicPage {
  const page = PUBLIC_PAGES.find((candidate) => candidate.path === path);
  if (!page) throw new Error(`No public page registered for ${path}`);
  return page;
}

/**
 * Full metadata for a public page. Open Graph is rebuilt per page because
 * Next replaces (not merges) a parent's openGraph object.
 */
export function publicPageMetadata(path: string): Metadata {
  const page = findPublicPage(path);
  // The home page shares a segment with the layout, so the title template
  // doesn't apply there and its title is used as is.
  const title = path === routes.home ? { absolute: page.title } : page.title;
  const shareTitle = path === routes.home ? page.title : `${page.title} · ${APP_NAME}`;
  return {
    title,
    description: page.description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: APP_NAME,
      url: path,
      title: shareTitle,
      description: page.description,
    },
    twitter: { card: "summary_large_image", title: shareTitle, description: page.description },
  };
}

/** For app pages: still usable from a link, but never listed in search results. */
export const PRIVATE_PAGE_ROBOTS: Metadata["robots"] = { index: false, follow: false };

export function sitemapEntries(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((page) => ({
    url: absoluteUrl(page.path),
    lastModified: page.lastModified,
    changeFrequency: "monthly",
    priority: page.priority,
  }));
}

export function robotsRules(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

type JsonLd = Record<string, unknown>;

/** Describes the app itself, so search can show it as free software. */
export function homeJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: APP_NAME,
        url: SITE_URL,
      },
      {
        "@type": "WebApplication",
        name: APP_NAME,
        url: SITE_URL,
        description: HOME_DESCRIPTION,
        applicationCategory: "DesignApplication",
        operatingSystem: "Any (runs in the browser)",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        license: "https://opensource.org/licenses/MIT",
        sameAs: [REPO_URL],
        author: { "@type": "Person", name: AUTHOR_NAME, url: AUTHOR_URL },
      },
      faqPage(HOME_FAQ),
    ],
  };
}

/** Home > (parent >) page trail, shown in place of the bare URL in search results. */
export function breadcrumbJsonLd(path: string): JsonLd {
  const page = findPublicPage(path);
  const trail = page.parent ? [findPublicPage(page.parent), page] : [page];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: APP_NAME, item: SITE_URL },
      ...trail.map((step, index) => ({
        "@type": "ListItem",
        position: index + 2,
        name: step.title,
        item: absoluteUrl(step.path),
      })),
    ],
  };
}

/** Questions and answers, so search can show them under the page's result. */
export function faqJsonLd(items: readonly FaqItem[]): JsonLd {
  return { "@context": "https://schema.org", ...faqPage(items) };
}

function faqPage(items: readonly FaqItem[]): JsonLd {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** JSON for a <script> tag; "<" is escaped so text can never close the tag early. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
