// When to load analytics (Google Tag Manager and Firebase Analytics), and
// the snippet that starts Tag Manager.

import { routes } from "./routes";

/**
 * Pages whose URL holds something private: a whole drawing (shared viewer),
 * an invite to a live session, or a one-time sign-in code. Analytics never
 * loads on them, so those URLs are never sent anywhere.
 */
const PRIVATE_URL_PAGES = [routes.view, routes.join, routes.signInFinish];

/** Production only, so local testing doesn't count as visits. */
export function shouldLoadAnalytics(pathname: string | null, environment: string | undefined): boolean {
  if (environment !== "production") return false;
  if (pathname === null) return false;
  return !PRIVATE_URL_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`));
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
