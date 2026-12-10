import type { Metadata } from "next";
import { Suspense } from "react";
import { BoardLoader } from "@/components/board/BoardLoader";
import { Loading } from "@/components/ui/Loading";
import { PageTransition } from "@/components/ui/PageTransition";
import { PRIVATE_PAGE_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = { title: "Canvas", robots: PRIVATE_PAGE_ROBOTS };

export default function BoardPage() {
  // BoardLoader reads the drawing id from the URL, which isn't known until
  // the request arrives, so it needs a Suspense fallback.
  return (
    <PageTransition>
      <Suspense fallback={<Loading label="Loading…" />}>
        <BoardLoader />
      </Suspense>
    </PageTransition>
  );
}
