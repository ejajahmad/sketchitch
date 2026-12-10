import type { Metadata } from "next";
import { UseCases } from "@/components/resources/UseCases";
import { ResourcePage } from "@/components/site/ResourcePage";
import { PageTransition } from "@/components/ui/PageTransition";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: `Use cases · ${APP_NAME}`,
  description: "Mind maps, flowcharts, architecture, wireframes, retros, roadmaps and more.",
};

export default function UseCasesPage() {
  return (
    <PageTransition>
      <ResourcePage
        eyebrow="Use cases"
        title="What people sketch here"
        lead="From a quick brainstorm to a diagram for your docs. Each idea comes with the quickest way to start it."
      >
        <UseCases />
      </ResourcePage>
    </PageTransition>
  );
}
