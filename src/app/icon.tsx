import { ImageResponse } from "next/og";
import { AppIcon } from "@/components/ui/AppIcon";

// App icons for browsers and the installed app (see manifest.ts): /icon/192 and /icon/512.
export function generateImageMetadata() {
  return [192, 512].map((size) => ({ id: String(size), size: { width: size, height: size }, contentType: "image/png" }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const size = Number(await id);
  return new ImageResponse(<AppIcon size={size} />, { width: size, height: size });
}
