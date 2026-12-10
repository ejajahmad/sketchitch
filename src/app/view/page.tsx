import type { Metadata } from "next";
import { PRIVATE_PAGE_ROBOTS } from "@/lib/seo";
import { ViewerLoader } from "@/components/share/ViewerLoader";

export const metadata: Metadata = { title: "Shared drawing", robots: PRIVATE_PAGE_ROBOTS };

export default function ViewPage() {
  return <ViewerLoader />;
}
