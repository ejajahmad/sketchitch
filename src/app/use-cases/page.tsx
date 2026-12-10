import type { Metadata } from "next";
import { UseCases } from "@/components/resources/UseCases";
import { ResourcePage } from "@/components/site/ResourcePage";
import { PageTransition } from "@/components/ui/PageTransition";
import { routes } from "@/lib/routes";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata(routes.useCases);

export default function UseCasesPage() {
  return (
    <PageTransition>
      <ResourcePage
        path={routes.useCases}
        eyebrow="Use cases"
        title="What people sketch here"
        lead="From a quick brainstorm to a diagram for your docs. Each idea comes with the quickest way to start it."
      >
        <UseCases />
      </ResourcePage>
    </PageTransition>
  );
}
