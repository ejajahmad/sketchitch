"use client";

import "@/lib/excalidrawAssets";
import { Excalidraw, MainMenu, getSceneVersion } from "@excalidraw/excalidraw";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import "@excalidraw/excalidraw/index.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { saveLibrary } from "@/lib/library";
import { renderSlide, type RenderedImage } from "@/lib/rendering";
import { REPO_URL } from "@/lib/config";
import { routes } from "@/lib/routes";
import { createScene, renameScene } from "@/lib/scenes";
import { exportSlidesToPdf, exportSlidesToPptx } from "@/lib/slideExport";
import { getSlides } from "@/lib/slides";
import { Loading } from "@/components/ui/Loading";
import { getTheme, subscribeToTheme, type Theme } from "@/lib/theme";
import type { Snapshot } from "@/lib/types";
import styles from "./Board.module.css";
import { loadBoard, type LoadedBoard } from "./loadBoard";
import { HistoryPanel } from "./HistoryPanel";
import { Presenter } from "./Presenter";
import { restoreVersion } from "./restoreVersion";
import { TopBar } from "./TopBar";
import { useAutosave } from "./useAutosave";

type LoadState = { status: "loading" } | { status: "missing" } | { status: "ready"; board: LoadedBoard };

export function Board({ sceneId }: { sceneId: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    loadBoard(sceneId).then((board) => {
      if (!cancelled) setState(board ? { status: "ready", board } : { status: "missing" });
    });
    return () => {
      cancelled = true;
    };
  }, [sceneId]);

  if (state.status === "loading") return <Loading label="Loading drawing…" />;
  if (state.status === "missing") {
    return (
      <p className={styles.message}>
        This drawing isn&apos;t in this browser, or it&apos;s in the trash. <Link href={routes.drawings}>See all drawings</Link>
      </p>
    );
  }
  return <Editor board={state.board} />;
}

type Presentation = { slides: RenderedImage[]; background: string };

function Editor({ board }: { board: LoadedBoard }) {
  const router = useRouter();
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const [name, setName] = useState(board.name);
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  // The editor only follows the app-wide theme (switched by the toggle in the
  // top bar). It never writes it back: while switching, the editor briefly
  // reports its old theme, and syncing that back would flip the theme forever.
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, () => "light" as Theme);
  const autosave = useAutosave(board.sceneId, getSceneVersion(board.initialData.elements ?? []));

  const handleRename = (nextName: string) => {
    setName(nextName.trim());
    void renameScene(board.sceneId, nextName);
    // Keeps exported file names in step with the drawing name.
    api?.updateScene({ appState: { name: nextName.trim() } });
  };

  /** Collects the frames to use as slides, or tells the user how to add one. */
  const getDeck = () => {
    if (!api) return null;
    const elements = api.getSceneElements() as readonly ExcalidrawElement[];
    const slides = getSlides(elements);
    if (slides.length === 0) {
      api.setToast({ message: "Add a frame (press F) to create a slide.", closable: true, duration: 4000 });
      return null;
    }
    return { name, slides, elements, files: api.getFiles(), background: api.getAppState().viewBackgroundColor };
  };

  const runExport = (exporter: (deck: NonNullable<ReturnType<typeof getDeck>>) => Promise<void>) => {
    const deck = getDeck();
    if (!deck) return;
    exporter(deck).catch((error) => {
      console.error(error);
      api?.setToast({ message: "Export failed. Please try again.", closable: true });
    });
  };

  const handleNewDrawing = async () => {
    const scene = await createScene();
    router.push(routes.drawing(scene.id));
  };

  const handleRestoreVersion = async (snapshot: Snapshot) => {
    if (!api) return;
    setHistoryOpen(false);
    try {
      await restoreVersion(api, board.sceneId, snapshot);
      api.setToast({ message: "Version restored. Press Ctrl/Cmd+Z to undo.", closable: true, duration: 5000 });
    } catch (error) {
      console.error(error);
      api.setToast({ message: "Couldn't restore that version. Please try again.", closable: true });
    }
  };

  const handlePresent = async () => {
    const deck = getDeck();
    if (!deck) return;
    const slides = await Promise.all(deck.slides.map((frame) => renderSlide(deck, frame)));
    setPresentation({ slides, background: deck.background });
  };

  return (
    <div className={styles.fullHeight}>
      <Excalidraw
        excalidrawAPI={setApi}
        initialData={board.initialData}
        name={name}
        aiEnabled={false}
        theme={theme}
        onChange={(elements, appState, files) => {
          autosave({ elements, appState, files });
        }}
        onLibraryChange={(items) => saveLibrary(items)}
        renderTopRightUI={() => (
          <TopBar name={name} onRename={handleRename} onPresent={() => void handlePresent()} />
        )}
      >
        <MainMenu>
          <MainMenu.Group title="Go to">
            <MainMenu.Item onSelect={() => router.push(routes.drawings)}>All drawings</MainMenu.Item>
            <MainMenu.Item onSelect={() => void handleNewDrawing()}>New drawing</MainMenu.Item>
            <MainMenu.Item onSelect={() => router.push(routes.home)}>Home page</MainMenu.Item>
            <MainMenu.ItemLink href={REPO_URL}>Source code on GitHub</MainMenu.ItemLink>
          </MainMenu.Group>
          <MainMenu.Separator />
          <MainMenu.Item onSelect={() => setHistoryOpen(true)}>Version history</MainMenu.Item>
          <MainMenu.DefaultItems.LoadScene />
          <MainMenu.DefaultItems.SaveToActiveFile />
          <MainMenu.DefaultItems.Export />
          <MainMenu.DefaultItems.SaveAsImage />
          <MainMenu.Item onSelect={() => runExport(exportSlidesToPdf)}>Export slides as PDF</MainMenu.Item>
          <MainMenu.Item onSelect={() => runExport(exportSlidesToPptx)}>Export slides as PowerPoint</MainMenu.Item>
          <MainMenu.Separator />
          <MainMenu.DefaultItems.CommandPalette />
          <MainMenu.DefaultItems.SearchMenu />
          <MainMenu.DefaultItems.Help />
          <MainMenu.DefaultItems.ClearCanvas />
          <MainMenu.Separator />
          <MainMenu.DefaultItems.ChangeCanvasBackground />
        </MainMenu>
      </Excalidraw>

      {historyOpen && (
        <HistoryPanel
          sceneId={board.sceneId}
          onRestore={(snapshot) => void handleRestoreVersion(snapshot)}
          onClose={() => setHistoryOpen(false)}
        />
      )}

      {presentation && (
        <Presenter
          slides={presentation.slides}
          background={presentation.background}
          onExit={() => setPresentation(null)}
        />
      )}
    </div>
  );
}
