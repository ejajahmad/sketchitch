import { ViewTransition } from "react";

/**
 * Fades pages in and out when navigating with links or the router.
 * Wraps each page (not the layout), because layouts stay mounted between pages.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
