import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "@/components/resources/GuidePage";
import { MERMAID_EDITOR_GUIDES } from "@/lib/guides";
import { routes } from "@/lib/routes";
import { publicPageMetadata } from "@/lib/seo";

// The main editor page has its own route; these are the per-diagram-type pages.
const TYPE_PAGES = MERMAID_EDITOR_GUIDES.filter((guide) => guide.path !== routes.mermaidLiveEditor);

export function generateStaticParams() {
  return TYPE_PAGES.map((guide) => ({ slug: guide.path.split("/").pop()! }));
}

function findTypePage(slug: string) {
  return TYPE_PAGES.find((guide) => guide.path === routes.mermaidEditorFor(slug));
}

export async function generateMetadata({ params }: PageProps<"/mermaid-live-editor/[slug]">): Promise<Metadata> {
  const guide = findTypePage((await params).slug);
  return guide ? publicPageMetadata(guide.path) : {};
}

export default async function MermaidTypePage({ params }: PageProps<"/mermaid-live-editor/[slug]">) {
  const guide = findTypePage((await params).slug);
  if (!guide) notFound();
  return <GuidePage guide={guide} />;
}
