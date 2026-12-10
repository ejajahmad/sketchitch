import type { Metadata } from "next";
import { PRIVATE_PAGE_ROBOTS } from "@/lib/seo";
import { OpenLatestDrawing } from "@/components/board/OpenLatestDrawing";

export const metadata: Metadata = { title: "Canvas", robots: PRIVATE_PAGE_ROBOTS };

export default function AppPage() {
  return <OpenLatestDrawing />;
}
