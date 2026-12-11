import type { Metadata } from "next";
import { FinishSignIn } from "@/components/account/FinishSignIn";
import { PRIVATE_PAGE_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = { title: "Signing in", robots: PRIVATE_PAGE_ROBOTS };

export default function FinishSignInPage() {
  return <FinishSignIn />;
}
