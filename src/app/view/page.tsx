import type { Metadata } from "next";
import { ViewerLoader } from "@/components/share/ViewerLoader";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = { title: `Shared drawing · ${APP_NAME}` };

export default function ViewPage() {
  return <ViewerLoader />;
}
