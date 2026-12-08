// Must be imported before "@excalidraw/excalidraw" so fonts load from this
// app (public/fonts, copied by scripts/copy-fonts.mjs) instead of a CDN.
// That keeps the editor fully offline.
declare global {
  interface Window {
    EXCALIDRAW_ASSET_PATH?: string | string[];
  }
}

if (typeof window !== "undefined") {
  window.EXCALIDRAW_ASSET_PATH = "/";
}

export {};
