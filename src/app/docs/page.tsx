import type { Metadata } from "next";
import { Docs } from "@/components/resources/Docs";
import { ResourcePage } from "@/components/site/ResourcePage";
import { PageTransition } from "@/components/ui/PageTransition";
import { routes } from "@/lib/routes";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata(routes.docs);

export default function DocsPage() {
  return (
    <PageTransition>
      <ResourcePage
        path={routes.docs}
        eyebrow="Documentation"
        title="How everything works"
        lead="Every feature in one place. Jump to a section from the contents, or read it top to bottom."
      >
        <Docs />
      </ResourcePage>
    </PageTransition>
  );
}
