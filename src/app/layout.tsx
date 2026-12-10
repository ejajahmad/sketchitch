import type { Metadata, Viewport } from "next";
import { FolderSyncStarter } from "@/components/ui/FolderSyncStarter";
import { ServiceWorkerRegistration } from "@/components/ui/ServiceWorkerRegistration";
import { APP_NAME } from "@/lib/config";
import { THEME_BOOT_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "A hand-drawn style whiteboard that keeps your drawings on your device.",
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
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
