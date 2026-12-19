import type { Metadata } from "next";
import { GuidePage } from "@/components/resources/GuidePage";
import { DRAWING_BOARD_GUIDE } from "@/lib/guides";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata(DRAWING_BOARD_GUIDE.path);

export default function OnlineDrawingBoardPage() {
  return <GuidePage guide={DRAWING_BOARD_GUIDE} />;
}
