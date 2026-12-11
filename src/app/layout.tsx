import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { CloudSyncStarter } from "@/components/account/CloudSyncStarter";
import { FolderSyncStarter } from "@/components/ui/FolderSyncStarter";
import { GoogleTagManager } from "@/components/ui/GoogleTagManager";
import { ServiceWorkerRegistration } from "@/components/ui/ServiceWorkerRegistration";
import { APP_NAME, AUTHOR_NAME, AUTHOR_URL } from "@/lib/config";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_URL } from "@/lib/seo";
import { THEME_BOOT_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  // Lets relative canonical and share-image URLs resolve to the real site.
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s · ${APP_NAME}` },
  description: HOME_DESCRIPTION,
  applicationName: APP_NAME,
  authors: [{ name: AUTHOR_NAME, url: AUTHOR_URL }],
  creator: AUTHOR_NAME,
  // Proves ownership of the site to Google Search Console.
  verification: { google: "vIr9Zr9OhJI8ZnOkC9tMkiT_hBEpHhSfYvVbqjCPgnA" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#9db2ff" },
    { media: "(prefers-color-scheme: dark)", color: "#12163a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The boot script sets data-theme before React loads, so the server's
    // <html> attributes intentionally differ from the browser's.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Must run before the page paints, so it's a plain inline script
            rather than next/script (which runs it after hydration starts). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body>
        {children}
        <FolderSyncStarter />
        <CloudSyncStarter />
        <ServiceWorkerRegistration />
        {/* It reads the URL, which a prerendered page only knows in the browser. */}
        <Suspense fallback={null}>
          <GoogleTagManager />
        </Suspense>
      </body>
    </html>
  );
}
