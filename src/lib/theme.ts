// One light/dark setting for the whole app: the landing page, the drawings
// list and the editor all follow it. It's stored once, not per drawing.
export type Theme = "light" | "dark";

// Kept from the original name so saved preferences carry over.
const THEME_KEY = "sketchboard-theme";
const THEME_CHANGE_EVENT = "sketchitch-theme-change";

/** A saved choice wins; with no saved choice, follow the operating system. */
export function resolveTheme(saved: string | null, systemPrefersDark: boolean): Theme {
  if (saved === "light" || saved === "dark") return saved;
  return systemPrefersDark ? "dark" : "light";
}

/** The theme currently shown (set on <html> before first paint by THEME_BOOT_SCRIPT). */
export function getTheme(): Theme {
  const shown = document.documentElement.dataset.theme;
  if (shown === "light" || shown === "dark") return shown;
  return resolveTheme(readSavedTheme(), matchMedia("(prefers-color-scheme: dark)").matches);
}

export function setTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage can be blocked (e.g. private mode); the theme still applies for this visit.
  }
  applyTheme(theme);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function subscribeToTheme(onChange: () => void): () => void {
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, onChange);
}

function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

function readSavedTheme(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

/**
 * Runs in <head> before the page paints, so a dark-mode user never sees a
 * white flash. It repeats resolveTheme's rule because it can't import modules.
 */
export const THEME_BOOT_SCRIPT = `(function () {
  var theme;
  try { theme = localStorage.getItem(${JSON.stringify(THEME_KEY)}); } catch (e) {}
  if (theme !== "light" && theme !== "dark") {
    theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();`;
