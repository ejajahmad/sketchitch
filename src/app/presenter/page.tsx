import type { Metadata } from "next";
import { PresenterView } from "@/components/present/PresenterView";

export const metadata: Metadata = { title: "Presenter view" };

export default function PresenterPage() {
  return <PresenterView />;
}
