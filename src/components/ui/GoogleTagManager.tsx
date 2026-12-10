"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { GTM_ID } from "@/lib/config";
import { shouldLoadTagManager, tagManagerSnippet } from "@/lib/analytics";

/** Loads Google Tag Manager after the page is interactive, so it never slows the first paint. */
export function GoogleTagManager() {
  const pathname = usePathname();
  if (!shouldLoadTagManager(pathname, process.env.NODE_ENV)) return null;
  return (
    <Script id="google-tag-manager" strategy="afterInteractive">
      {tagManagerSnippet(GTM_ID)}
    </Script>
  );
}
