import type { Metadata } from "next";
import { StartGuide } from "@/components/resources/StartGuide";
import { ResourcePage } from "@/components/site/ResourcePage";
import { PageTransition } from "@/components/ui/PageTransition";
import { routes } from "@/lib/routes";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata(routes.start);

export default function StartPage() {
  return (
    <PageTransition>
      <ResourcePage
        path={routes.start}
        eyebrow="How to start"
        title="Your first drawing in five minutes"
        lead="No sign-up and nothing to install. Here's everything you need to go from a blank page to something you can share."
      >
        <StartGuide />
      </ResourcePage>
    </PageTransition>
  );
}
