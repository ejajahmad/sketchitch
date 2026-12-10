import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTransition } from "@/components/ui/PageTransition";
import { routes } from "@/lib/routes";
import { homeJsonLd, publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata(routes.home);

export default function HomePage() {
  return (
    <PageTransition>
      <JsonLd data={homeJsonLd()} />
      <LandingPage />
    </PageTransition>
  );
}
