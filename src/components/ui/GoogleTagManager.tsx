"use client";

import Script from "next/script";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { GTM_ID } from "@/lib/config";
import { shouldLoadAnalytics, tagManagerSnippet } from "@/lib/analytics";
import { startAnalytics } from "@/lib/firebase/client";

/** Loads Google Tag Manager and Firebase Analytics after the page is interactive, so they never slow the first paint. */
export function GoogleTagManager() {
  const pathname = usePathname();
  const allowed = shouldLoadAnalytics(pathname, process.env.NODE_ENV);

  useEffect(() => {
    if (allowed) startAnalytics().catch(() => {});
  }, [allowed]);

  if (!allowed) return null;
  return (
    <Script id="google-tag-manager" strategy="afterInteractive">
      {tagManagerSnippet(GTM_ID)}
    </Script>
  );
}
