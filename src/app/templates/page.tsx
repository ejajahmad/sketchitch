import type { Metadata } from "next";
import { TemplateGallery } from "@/components/templates/TemplateGallery";
import { ResourcePage } from "@/components/site/ResourcePage";
import { PageTransition } from "@/components/ui/PageTransition";
import { routes } from "@/lib/routes";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata(routes.templates);

export default function TemplatesPage() {
  return (
    <PageTransition>
      <ResourcePage
        path={routes.templates}
        eyebrow="Templates"
        title="Free diagram templates"
        lead="Flowcharts, mind maps, org charts, retros, Gantt charts and more. Each one opens in your browser, ready to edit, with no sign-up."
      >
        <TemplateGallery />
      </ResourcePage>
    </PageTransition>
  );
}
