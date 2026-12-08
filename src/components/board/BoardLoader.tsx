"use client";

import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { Loading } from "@/components/ui/Loading";

// The editor uses browser-only APIs (canvas, IndexedDB), so skip server rendering.
const Board = dynamic(() => import("./Board").then((module) => module.Board), {
  ssr: false,
  loading: () => <Loading label="Loading editor…" />,
});

export function BoardLoader() {
  const { id } = useParams<{ id: string }>();
  return <Board key={id} sceneId={id} />;
}
