"use client";

import "@/lib/excalidrawAssets";
import { CaptureUpdateAction, Excalidraw, MainMenu, getSceneVersion } from "@excalidraw/excalidraw";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import "@excalidraw/excalidraw/index.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { saveLibrary } from "@/lib/library";
import { renderSlide } from "@/lib/rendering";
import { loadTransition, type PresentedSlide } from "@/lib/presentation";
import { downloadBlob } from "@/lib/download";
import { REPO_URL } from "@/lib/config";
import { routes } from "@/lib/routes";
import { createRoom, deleteRoom } from "@/lib/collab/roomStore";
import { getFiles } from "@/lib/files";
import { getImageFileIds } from "@/lib/sceneState";
import { createScene, getScene, renameScene, setSceneRoom, subscribeToSceneChanges } from "@/lib/scenes";
import { exportSlidesToPdf, exportSlidesToPptx } from "@/lib/slideExport";
import { getSlideNotes, getSlides, getSlideTitle } from "@/lib/slides";
import { Loading } from "@/components/ui/Loading";
import { getTheme, subscribeToTheme, type Theme } from "@/lib/theme";
import type { Snapshot } from "@/lib/types";
import styles from "./Board.module.css";
import { loadBoard, type LoadedBoard } from "./loadBoard";
import { HistoryPanel } from "./HistoryPanel";
import { insertBesideDrawing, insertElements, tidyUp } from "./canvasActions";
import { MindMapHint } from "./MindMapHint";
import { useMindMapKeys } from "./useMindMapKeys";
import { TemplatePicker } from "@/components/templates/TemplatePicker";
import { MermaidDialog } from "@/components/mermaid/MermaidDialog";
import { mermaidToElements, type ConvertedDiagram } from "@/components/mermaid/mermaidToElements";
import { extractMermaid } from "@/lib/mermaid";
import { templateElements } from "@/lib/templates/convert";
import type { Template } from "@/lib/templates";
import { Presenter } from "@/components/present/Presenter";
import { SlidesPanel } from "./SlidesPanel";
import { ShareDialog } from "@/components/share/ShareDialog";
import { restoreVersion } from "./restoreVersion";
import { TopBar } from "./TopBar";
import { useAutosave } from "./useAutosave";
import { useCollaboration } from "./useCollaboration";
import { useAccount } from "@/components/account/useAccount";
import type { LiveControls } from "@/components/share/CollaborationPanel";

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

type Presentation = { slides: PresentedSlide[]; background: string; startIndex: number };

function Editor({ board }: { board: LoadedBoard }) {
  const router = useRouter();
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const [name, setName] = useState(board.name);
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  // Open with optional starting code (from a paste that couldn't be converted).
  const [mermaidDialog, setMermaidDialog] = useState<{ code?: string } | null>(null);
  const [slidesOpen, setSlidesOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [mindMapMode, setMindMapMode] = useState(false);
  // The editor only follows the app-wide theme (switched by the toggle in the
  // top bar). It never writes it back: while switching, the editor briefly
  // reports its old theme, and syncing that back would flip the theme forever.
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, () => "light" as Theme);
  const autosave = useAutosave(board.sceneId, getSceneVersion(board.initialData.elements ?? []));
  const accountState = useAccount();
  const account = accountState.status === "signed-in" ? accountState.account : null;
  const [roomId, setRoomId] = useState(board.roomId);
  const { collaboration, onSceneChange, onPointerUpdate } = useCollaboration(api, roomId, account);

  useMindMapKeys(api, mindMapMode);

  const unlinkRoom = async () => {
    await setSceneRoom(board.sceneId, null);
    setRoomId(null);
  };

  const live: LiveControls = {
    collaboration,
    start: async () => {
      if (!account) return;
      const room = await createRoom(account, name);
      await setSceneRoom(board.sceneId, room.id);
      setRoomId(room.id);
    },
    stop: async () => {
      if (roomId) await deleteRoom(roomId);
      await unlinkRoom();
    },
    leave: unlinkRoom,
  };

  // The owner ended the session (or removed this person): keep drawing alone, with a copy of the drawing.
  const sessionEnded = collaboration.status === "ended";
  useEffect(() => {
    if (!sessionEnded) return;
    api?.setToast({ message: "The live session ended. Your copy of the drawing stays here.", closable: true });
    void setSceneRoom(board.sceneId, null).then(() => setRoomId(null));
  }, [sessionEnded, api, board.sceneId]);

  // Edits to this drawing made on another device arrive through account sync.
  // (In a live session they arrive through the room instead.)
  useEffect(() => {
    if (!api || roomId) return;
    return subscribeToSceneChanges(({ id, kind, source }) => {
      if (id !== board.sceneId || kind !== "saved" || source !== "remote") return;
      void showSavedCopy(api, board.sceneId);
    });
  }, [api, roomId, board.sceneId]);

  const handleTemplate = async (template: Template) => {
    setTemplatesOpen(false);
    if (!api) return;
    insertElements(api, await templateElements(template));
    api.scrollToContent(undefined, { fitToViewport: true, viewportZoomFactor: 0.9, animate: true });
    if (template.id === "mind-map") setMindMapMode(true);
  };

  const insertDiagram = (diagram: ConvertedDiagram) => {
    if (!api) return;
    // Pictures (for diagram types that can't become shapes) must exist before the elements that show them.
    const files = Object.values(diagram.files);
    if (files.length > 0) api.addFiles(files);
    const placed = insertBesideDrawing(api, diagram.elements);
    // Bring the new diagram into view, zooming out if it's too big but never zooming in past 100%.
    api.scrollToContent(placed, { fitToContent: true, animate: true });
  };

  const handleMermaidInsert = (diagram: ConvertedDiagram) => {
    setMermaidDialog(null);
    insertDiagram(diagram);
  };

  /** Pasted Mermaid becomes a diagram; if it can't be read, the dialog opens with it to fix. */
  const pasteMermaid = async (code: string) => {
    try {
      insertDiagram(await mermaidToElements(code));
      api?.setToast({ message: "Turned your Mermaid code into a diagram. Ctrl/Cmd+Z to undo.", closable: true, duration: 4000 });
    } catch {
      setMermaidDialog({ code });
    }
  };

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

  /** GIF or video of the slides, using the transition chosen while presenting. */
  const exportMovie = async (kind: "gif" | "video") => {
    const deck = getDeck();
    if (!api || !deck) return;
    const movie = await import("@/lib/slideMovie");
    const transition = loadTransition();
    if (kind === "video" && !movie.videoFormat()) {
      api.setToast({ message: "This browser can't record video. Try Chrome, Edge or Safari.", closable: true });
      return;
    }
    const seconds = movie.movieSeconds(deck.slides.length, transition);
    api.setToast({
      message: kind === "gif" ? "Making your GIF…" : `Recording your video (about ${seconds} s)…`,
      duration: 60_000,
    });
    try {
      const slides = await Promise.all(deck.slides.map((frame) => renderSlide(deck, frame)));
      const input = { slides, background: deck.background, transition };
      if (kind === "gif") downloadBlob(await movie.exportSlidesAsGif(input), `${deck.name}.gif`);
      else {
        const { blob, extension } = await movie.exportSlidesAsVideo(input);
        downloadBlob(blob, `${deck.name}.${extension}`);
      }
      api.setToast({ message: "Export ready.", duration: 2500 });
    } catch (error) {
      console.error(error);
      api.setToast({ message: "Export failed. Please try again.", closable: true });
    }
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

  const handlePresent = async (startIndex = 0) => {
    const deck = getDeck();
    if (!deck) return;
    const images = await Promise.all(deck.slides.map((frame) => renderSlide(deck, frame)));
    const slides = deck.slides.map((frame, index) => ({
      image: images[index],
      title: getSlideTitle(frame, index),
      notes: getSlideNotes(frame),
    }));
    setPresentation({ slides, background: deck.background, startIndex });
  };

  return (
    <div className={styles.fullHeight}>
      <Excalidraw
        excalidrawAPI={setApi}
        initialData={board.initialData}
        name={name}
        aiEnabled={false}
        theme={theme}
        isCollaborating={collaboration.status === "live"}
        onPointerUpdate={onPointerUpdate}
        onChange={(elements, appState, files) => {
          autosave({ elements, appState, files });
          onSceneChange();
        }}
        onLibraryChange={(items) => saveLibrary(items)}
        onPaste={(data) => {
          const code = data.text ? extractMermaid(data.text) : null;
          if (!code) return true; // Not Mermaid: let the editor paste it as usual.
          void pasteMermaid(code);
          return false;
        }}
        renderTopRightUI={() => (
          <TopBar
            name={name}
            onRename={handleRename}
            onTidy={() => api && tidyUp(api)}
            onSlides={() => setSlidesOpen((open) => !open)}
            onShare={() => setShareOpen(true)}
            onPresent={() => void handlePresent()}
          />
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
          <MainMenu.Item onSelect={() => setShareOpen(true)}>Collaborate live or share…</MainMenu.Item>
          <MainMenu.Item onSelect={() => setTemplatesOpen(true)}>Add a template…</MainMenu.Item>
          <MainMenu.Item onSelect={() => setMermaidDialog({})}>Diagram from Mermaid…</MainMenu.Item>
          <MainMenu.Item onSelect={() => setMindMapMode((on) => !on)}>
            {mindMapMode ? "Turn off mind-map mode" : "Mind-map mode"}
          </MainMenu.Item>
          <MainMenu.Item onSelect={() => api && tidyUp(api)}>Tidy up diagram</MainMenu.Item>
          <MainMenu.Item onSelect={() => setHistoryOpen(true)}>Version history</MainMenu.Item>
          <MainMenu.DefaultItems.LoadScene />
          <MainMenu.DefaultItems.SaveToActiveFile />
          <MainMenu.DefaultItems.Export />
          <MainMenu.DefaultItems.SaveAsImage />
          <MainMenu.Item onSelect={() => setSlidesOpen(true)}>Slides and speaker notes</MainMenu.Item>
          <MainMenu.Item onSelect={() => runExport(exportSlidesToPdf)}>Export slides as PDF</MainMenu.Item>
          <MainMenu.Item onSelect={() => runExport(exportSlidesToPptx)}>Export slides as PowerPoint</MainMenu.Item>
          <MainMenu.Item onSelect={() => void exportMovie("gif")}>Export slides as GIF</MainMenu.Item>
          <MainMenu.Item onSelect={() => void exportMovie("video")}>Export slides as video</MainMenu.Item>
          <MainMenu.Separator />
          <MainMenu.DefaultItems.CommandPalette />
          <MainMenu.DefaultItems.SearchMenu />
          <MainMenu.DefaultItems.Help />
          <MainMenu.DefaultItems.ClearCanvas />
          <MainMenu.Separator />
          <MainMenu.DefaultItems.ChangeCanvasBackground />
        </MainMenu>
      </Excalidraw>

      {mindMapMode && <MindMapHint onTurnOff={() => setMindMapMode(false)} />}

      {templatesOpen && (
        <TemplatePicker
          title="Add a template"
          onPick={(template) => void handleTemplate(template)}
          onClose={() => setTemplatesOpen(false)}
        />
      )}

      {mermaidDialog && (
        <MermaidDialog
          initialCode={mermaidDialog.code}
          onInsert={handleMermaidInsert}
          onClose={() => setMermaidDialog(null)}
        />
      )}

      {shareOpen && api && <ShareDialog api={api} name={name} live={live} onClose={() => setShareOpen(false)} />}

      {slidesOpen && api && (
        <SlidesPanel
          api={api}
          onPresent={(startIndex) => void handlePresent(startIndex)}
          onClose={() => setSlidesOpen(false)}
        />
      )}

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
          startIndex={presentation.startIndex}
          onExit={() => setPresentation(null)}
        />
      )}
    </div>
  );
}

/** Shows the copy of the drawing saved here, after sync brought a newer one from another device. */
async function showSavedCopy(api: ExcalidrawImperativeAPI, sceneId: string): Promise<void> {
  const scene = await getScene(sceneId);
  if (!scene) return;
  const have = api.getFiles();
  const missing = getImageFileIds(scene.elements).filter((id) => !have[id]);
  if (missing.length > 0) api.addFiles(await getFiles(missing));
  // Not undoable: it's someone else's edit, not this person's.
  api.updateScene({ elements: scene.elements, captureUpdate: CaptureUpdateAction.NEVER });
}
