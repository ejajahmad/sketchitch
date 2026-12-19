import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "@/components/resources/GuidePage";
import { routes } from "@/lib/routes";
import { publicPageMetadata } from "@/lib/seo";
import { TEMPLATE_GUIDES } from "@/lib/templateGuides";

export function generateStaticParams() {
  return TEMPLATE_GUIDES.map((guide) => ({ slug: guide.path.split("/").pop()! }));
}

function findTemplatePage(slug: string) {
  return TEMPLATE_GUIDES.find((guide) => guide.path === routes.template(slug));
}

export async function generateMetadata({ params }: PageProps<"/templates/[slug]">): Promise<Metadata> {
  const guide = findTemplatePage((await params).slug);
  return guide ? publicPageMetadata(guide.path) : {};
}

export default async function TemplatePage({ params }: PageProps<"/templates/[slug]">) {
  const guide = findTemplatePage((await params).slug);
  if (!guide) notFound();
  return <GuidePage guide={guide} />;
}
