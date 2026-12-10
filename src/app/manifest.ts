import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/config";
import { ICON_SKY } from "@/components/ui/AppIcon";

// Makes the app installable ("Install app" in Chrome/Edge, "Add to Home Screen" on phones).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: "sketchitch",
    description: "A hand-drawn style whiteboard that keeps your drawings on your device.",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: ICON_SKY,
    theme_color: ICON_SKY,
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
