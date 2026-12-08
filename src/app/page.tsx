import { LandingPage } from "@/components/landing/LandingPage";
import { PageTransition } from "@/components/ui/PageTransition";

export default function HomePage() {
  return (
    <PageTransition>
      <LandingPage />
    </PageTransition>
  );
}
