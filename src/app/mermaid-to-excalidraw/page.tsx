import type { Metadata } from "next";
import { GuidePage } from "@/components/resources/GuidePage";
import { MERMAID_GUIDE } from "@/lib/guides";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata(MERMAID_GUIDE.path);

export default function MermaidToExcalidrawPage() {
  return <GuidePage guide={MERMAID_GUIDE} />;
}
