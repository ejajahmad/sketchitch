import type { Metadata } from "next";
import { PRIVATE_PAGE_ROBOTS } from "@/lib/seo";
import { PresenterView } from "@/components/present/PresenterView";

export const metadata: Metadata = { title: "Presenter view", robots: PRIVATE_PAGE_ROBOTS };

export default function PresenterPage() {
  return <PresenterView />;
}
