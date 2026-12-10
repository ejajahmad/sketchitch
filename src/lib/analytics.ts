// When to load Google Tag Manager, and the snippet that starts it.

import { routes } from "./routes";

/**
 * Production only, so local testing doesn't count as visits. Never on the
 * shared viewer: its URL carries the whole drawing, and that must not be
 * sent to analytics.
 */
export function shouldLoadTagManager(pathname: string | null, environment: string | undefined): boolean {
  if (environment !== "production") return false;
  if (pathname === null) return false;
  return pathname !== routes.view && !pathname.startsWith(`${routes.view}/`);
}

/** Google's standard container snippet, for one container id. */
export function tagManagerSnippet(containerId: string): string {
  const id = JSON.stringify(containerId);
  return (
    "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});" +
    "var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;" +
    "j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);" +
    `})(window,document,'script','dataLayer',${id});`
  );
}
