import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { PageTransition } from "@/components/ui/PageTransition";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = { title: `Your drawings · ${APP_NAME}` };

export default function DrawingsPage() {
  return (
    <PageTransition>
      <Dashboard />
    </PageTransition>
  );
}
