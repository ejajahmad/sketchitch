import type { Metadata } from "next";
import { GuidePage } from "@/components/resources/GuidePage";
import { findGuide } from "@/lib/guides";
import { routes } from "@/lib/routes";
import { publicPageMetadata } from "@/lib/seo";

const guide = findGuide(routes.excalidrawAlternative)!;

export const metadata: Metadata = publicPageMetadata(guide.path);

export default function ExcalidrawAlternativePage() {
  return <GuidePage guide={guide} />;
}
