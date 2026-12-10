import { routes } from "@/lib/routes";

export interface ResourceLink {
  href: string;
  title: string;
  description: string;
}

/** The pages under "Resources" in the site nav, in menu order. */
export const RESOURCE_LINKS: readonly ResourceLink[] = [
  { href: routes.start, title: "How to start", description: "Your first drawing in five minutes" },
  { href: routes.useCases, title: "Use cases", description: "Ideas for what to sketch and how" },
  { href: routes.docs, title: "Documentation", description: "Every feature, explained" },
];
