import type { Metadata } from "next";
import { OpenLatestDrawing } from "@/components/board/OpenLatestDrawing";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = { title: `Canvas · ${APP_NAME}` };

export default function AppPage() {
  return <OpenLatestDrawing />;
}
