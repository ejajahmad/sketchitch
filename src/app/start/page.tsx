import type { Metadata } from "next";
import { StartGuide } from "@/components/resources/StartGuide";
import { ResourcePage } from "@/components/site/ResourcePage";
import { PageTransition } from "@/components/ui/PageTransition";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: `How to start · ${APP_NAME}`,
  description: "Make your first drawing, present it and share it in a few minutes.",
};

export default function StartPage() {
  return (
    <PageTransition>
      <ResourcePage
        eyebrow="How to start"
        title="Your first drawing in five minutes"
        lead="No sign-up and nothing to install. Here's everything you need to go from a blank page to something you can share."
      >
        <StartGuide />
      </ResourcePage>
    </PageTransition>
  );
}
