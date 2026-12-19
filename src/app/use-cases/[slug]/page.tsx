import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "@/components/resources/GuidePage";
import { USE_CASE_GUIDES, useCaseSlug } from "@/lib/guides";
import { routes } from "@/lib/routes";
import { publicPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return USE_CASE_GUIDES.map((guide) => ({ slug: useCaseSlug(guide) }));
}

function findUseCase(slug: string) {
  return USE_CASE_GUIDES.find((guide) => guide.path === routes.useCase(slug));
}

export async function generateMetadata({ params }: PageProps<"/use-cases/[slug]">): Promise<Metadata> {
  const guide = findUseCase((await params).slug);
  return guide ? publicPageMetadata(guide.path) : {};
}

export default async function UseCasePage({ params }: PageProps<"/use-cases/[slug]">) {
  const guide = findUseCase((await params).slug);
  if (!guide) notFound();
  return <GuidePage guide={guide} />;
}
