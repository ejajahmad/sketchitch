"use client";

import dynamic from "next/dynamic";
import { Loading } from "@/components/ui/Loading";

// The drawing lives in the URL's "#" part, which only the browser can read.
const SharedViewer = dynamic(() => import("./SharedViewer").then((module) => module.SharedViewer), {
  ssr: false,
  loading: () => <Loading label="Opening drawing…" />,
});

export function ViewerLoader() {
  return <SharedViewer />;
}
