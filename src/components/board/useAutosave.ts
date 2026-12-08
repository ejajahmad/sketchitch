import { useEffect, useMemo } from "react";
import { createAutosaver } from "@/lib/autosaver";

/** Returns a callback that saves the drawing shortly after the user stops editing. */
export function useAutosave(sceneId: string, initialVersion: number) {
  const save = useMemo(() => createAutosaver(sceneId, initialVersion), [sceneId, initialVersion]);

  // Save right away when the tab is hidden or the editor closes.
  useEffect(() => {
    const flushWhenHidden = () => {
      if (document.visibilityState === "hidden") save.flush();
    };
    document.addEventListener("visibilitychange", flushWhenHidden);
    window.addEventListener("pagehide", save.flush);
    return () => {
      document.removeEventListener("visibilitychange", flushWhenHidden);
      window.removeEventListener("pagehide", save.flush);
      save.flush();
    };
  }, [save]);

  return save;
}
