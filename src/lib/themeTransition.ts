import { flushSync } from "react-dom";
import { setTheme, type Theme } from "./theme";

/**
 * Switches theme with a circle that grows from the toggle button.
 * Falls back to an instant switch where the browser lacks view transitions
 * or the user prefers reduced motion.
 */
export function switchThemeAnimated(theme: Theme, origin: { x: number; y: number }): void {
  const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || prefersReducedMotion) {
    setTheme(theme);
    return;
  }

  const root = document.documentElement;
  root.style.setProperty("--reveal-x", `${origin.x}px`);
  root.style.setProperty("--reveal-y", `${origin.y}px`);
  // The class scopes the reveal animation to theme switches, so page
  // navigations keep their own transition.
  root.classList.add("theme-switching");
  const transition = document.startViewTransition(() => {
    // Render the new theme (including the editor) synchronously, before the
    // browser takes its "after" snapshot. Don't wait for an animation frame
    // here: rendering is paused during this callback, so it would never come.
    flushSync(() => setTheme(theme));
  });
  transition.finished.finally(() => root.classList.remove("theme-switching"));
}
