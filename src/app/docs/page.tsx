import type { Metadata } from "next";
import { Docs } from "@/components/resources/Docs";
import { ResourcePage } from "@/components/site/ResourcePage";
import { PageTransition } from "@/components/ui/PageTransition";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: `Documentation · ${APP_NAME}`,
  description: "How every feature works: canvas, shortcuts, templates, mind maps, presenting, sharing and backups.",
};

export default function DocsPage() {
  return (
    <PageTransition>
      <ResourcePage
        eyebrow="Documentation"
        title="How everything works"
        lead="Every feature in one place. Jump to a section from the contents, or read it top to bottom."
      >
        <Docs />
      </ResourcePage>
    </PageTransition>
  );
}
