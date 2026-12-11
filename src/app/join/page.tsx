import type { Metadata } from "next";
import { JoinRoom } from "@/components/account/JoinRoom";
import { PRIVATE_PAGE_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = { title: "Join a live drawing", robots: PRIVATE_PAGE_ROBOTS };

export default function JoinPage() {
  return <JoinRoom />;
}
