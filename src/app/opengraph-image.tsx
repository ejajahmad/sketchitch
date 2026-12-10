import { ImageResponse } from "next/og";
import { ICON_SKY } from "@/components/ui/AppIcon";
import { APP_NAME } from "@/lib/config";

// The picture shown when a link to the site is shared (Slack, X, LinkedIn…).
// Every page inherits it. Drawn with plain boxes: next/og supports only simple CSS.

export const alt = `${APP_NAME}: a free, hand-drawn online whiteboard`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CLOUD = "#ffffff";
const CLOUD_EDGE = "#7189f0";

type Box = [left: number, top: number, width: number, height: number];

// Overlapping pills, like the clouds on the site. Each gets a blue rim
// from a copy shifted down-right behind it.
const CLOUD_PILLS: Box[] = [
  [-60, 470, 420, 70],
  [-40, 520, 560, 80],
  [700, 500, 380, 70],
  [820, 450, 460, 74],
  [600, 560, 700, 90],
  [960, 70, 200, 46],
  [900, 100, 300, 52],
];

function pill([left, top, width, height]: Box, color: string, shift: number) {
  return (
    <div
      key={`${color}-${left}-${top}`}
      style={{
        position: "absolute",
        left: left + shift,
        top: top + shift,
        width,
        height,
        borderRadius: height / 2,
        background: color,
      }}
    />
  );
}

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: ICON_SKY,
          fontFamily: "sans-serif",
        }}
      >
        {CLOUD_PILLS.map((box) => pill(box, CLOUD_EDGE, 5))}
        {CLOUD_PILLS.map((box) => pill(box, CLOUD, 0))}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 90,
            width: 900,
            display: "flex",
            flexDirection: "column",
            color: "#ffffff",
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 700, opacity: 0.9 }}>{APP_NAME}</div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, marginTop: 24, letterSpacing: -2 }}>
            Sketch ideas the way you&apos;d draw them on paper.
          </div>
          <div style={{ fontSize: 30, marginTop: 28, opacity: 0.92 }}>
            Free · No sign-up · Works offline
          </div>
        </div>
      </div>
    ),
    size,
  );
}
