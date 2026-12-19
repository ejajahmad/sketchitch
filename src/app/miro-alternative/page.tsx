import type { Metadata } from "next";
import { GuidePage } from "@/components/resources/GuidePage";
import { findGuide } from "@/lib/guides";
import { routes } from "@/lib/routes";
import { publicPageMetadata } from "@/lib/seo";

const guide = findGuide(routes.miroAlternative)!;

export const metadata: Metadata = publicPageMetadata(guide.path);

export default function MiroAlternativePage() {
  return <GuidePage guide={guide} />;
}
