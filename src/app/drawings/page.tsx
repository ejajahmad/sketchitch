import type { Metadata } from "next";
import { PRIVATE_PAGE_ROBOTS } from "@/lib/seo";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { PageTransition } from "@/components/ui/PageTransition";

export const metadata: Metadata = { title: "Your drawings", robots: PRIVATE_PAGE_ROBOTS };

export default function DrawingsPage() {
  return (
    <PageTransition>
      <Dashboard />
    </PageTransition>
  );
}
