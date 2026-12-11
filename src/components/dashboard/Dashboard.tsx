"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFolderSync } from "@/components/ui/useFolderSync";
import { APP_NAME } from "@/lib/config";
import { filterScenes, type FolderFilter } from "@/lib/dashboard";
import { createFolder, deleteFolder, listFolders, renameFolder } from "@/lib/folders";
import { importDrawingFile } from "@/lib/importFile";
import { routes } from "@/lib/routes";
import { AccountButton } from "@/components/account/AccountButton";
import { GitHubLink } from "@/components/ui/GitHubLink";
import { Cloud, SkyBackdrop } from "@/components/ui/Sky";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useDialog } from "@/components/ui/useDialog";
import {
  createScene,
  deleteSceneForever,
  duplicateScene,
  listScenes,
  listTrashedScenes,
  moveScene,
  moveSceneToTrash,
  renameScene,
  restoreSceneFromTrash,
  subscribeToSceneChanges,
} from "@/lib/scenes";
import { emptyTrash, purgeExpiredTrash } from "@/lib/trash";
import type { Folder, FolderId, SceneMeta } from "@/lib/types";
import styles from "./Dashboard.module.css";
import { FolderList } from "./FolderList";
import { SafetyPanel } from "./SafetyPanel";
import { SceneCard } from "./SceneCard";
import { TrashView } from "./TrashView";
import { TemplatePicker } from "@/components/templates/TemplatePicker";
import type { Template } from "@/lib/templates";

type DashboardData = { scenes: SceneMeta[]; trash: SceneMeta[]; folders: Folder[]; loadedAt: number };
type Notice = { message: string; undo?: () => Promise<void> };

async function loadDashboardData(): Promise<DashboardData> {
  await purgeExpiredTrash();
  const [scenes, trash, folders] = await Promise.all([listScenes(), listTrashedScenes(), listFolders()]);
  return { scenes, trash, folders, loadedAt: Date.now() };
}

export function Dashboard() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [scenes, setScenes] = useState<SceneMeta[]>([]);
  const [trash, setTrash] = useState<SceneMeta[]>([]);
  const [loadedAt, setLoadedAt] = useState(0);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [trashOpen, setTrashOpen] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const { importCount } = useFolderSync();
  const [selectedFolder, setSelectedFolder] = useState<FolderFilter>("all");
  const [query, setQuery] = useState("");
  const [loaded, setLoaded] = useState(false);
  const { dialog, askText, askConfirm } = useDialog();

  const showData = useCallback((data: DashboardData) => {
    setScenes(data.scenes);
    setTrash(data.trash);
    setFolders(data.folders);
    setLoadedAt(data.loadedAt);
    setLoaded(true);
  }, []);

  const reload = async () => showData(await loadDashboardData());

  useEffect(() => {
    let cancelled = false;
    loadDashboardData().then((data) => {
      if (!cancelled) showData(data);
    });
    return () => {
      cancelled = true;
    };
    // importCount: drawings arrived from the sync folder.
  }, [showData, importCount]);

  // Drawings that arrive from the account (edited on another device) show up without a reload.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = subscribeToSceneChanges(({ source }) => {
      if (source !== "remote") return;
      clearTimeout(timer);
      // A first sync can bring many drawings at once; reload once they've settled.
      timer = setTimeout(() => void loadDashboardData().then(showData), 300);
    });
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [showData]);

  // Notices fade away on their own.
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  // New drawings go into the folder being viewed, if any.
  const currentFolderId: FolderId | null = selectedFolder === "all" ? null : selectedFolder;

  const handleNewDrawing = async () => {
    const scene = await createScene({ folderId: currentFolderId });
    router.push(routes.drawing(scene.id));
  };

  const handleTemplate = async (template: Template) => {
    // Loaded on demand: converting templates needs the (large) editor package.
    const { templateElements } = await import("@/lib/templates/convert");
    const elements = await templateElements(template);
    const scene = await createScene({ name: template.name, folderId: currentFolderId, content: { elements, appState: {} } });
    router.push(routes.drawing(scene.id));
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const scene = await importDrawingFile(file, currentFolderId);
      router.push(routes.drawing(scene.id));
    } catch {
      await askConfirm({
        title: "Couldn't open that file",
        message: "Choose a .excalidraw drawing file.",
        confirmLabel: "OK",
      });
    }
  };

  const runAndReload = (action: () => Promise<unknown>) => async () => {
    await action();
    await reload();
  };

  const handleCreateFolder = async () => {
    const name = await askText({ title: "New folder", confirmLabel: "Create" });
    if (name) await runAndReload(() => createFolder(name))();
  };

  const handleRenameFolder = async (folder: Folder) => {
    const name = await askText({ title: "Rename folder", initialValue: folder.name });
    if (name) await runAndReload(() => renameFolder(folder.id, name))();
  };

  const handleDeleteFolder = async (folder: Folder) => {
    const confirmed = await askConfirm({
      title: `Delete "${folder.name}"?`,
      message: "The folder is removed, but its drawings are kept.",
      confirmLabel: "Delete folder",
      danger: true,
    });
    if (!confirmed) return;
    if (selectedFolder === folder.id) setSelectedFolder("all");
    await runAndReload(() => deleteFolder(folder.id))();
  };

  const handleRenameScene = async (scene: SceneMeta) => {
    const name = await askText({ title: "Rename drawing", initialValue: scene.name });
    if (name) await runAndReload(() => renameScene(scene.id, name))();
  };

  // Moving to the trash is undoable, so it doesn't ask first.
  const handleTrashScene = async (scene: SceneMeta) => {
    await runAndReload(() => moveSceneToTrash(scene.id))();
    setNotice({
      message: `"${scene.name}" moved to the trash.`,
      undo: runAndReload(() => restoreSceneFromTrash(scene.id)),
    });
  };

  const handleDeleteForever = async (scene: SceneMeta) => {
    const confirmed = await askConfirm({
      title: `Delete "${scene.name}" for good?`,
      message: "It and its version history will be gone. This can't be undone.",
      confirmLabel: "Delete forever",
      danger: true,
    });
    if (confirmed) await runAndReload(() => deleteSceneForever(scene.id))();
  };

  const handleEmptyTrash = async () => {
    const confirmed = await askConfirm({
      title: "Empty the trash?",
      message: `${trash.length} drawing${trash.length === 1 ? "" : "s"} will be deleted for good. This can't be undone.`,
      confirmLabel: "Empty trash",
      danger: true,
    });
    if (confirmed) await runAndReload(emptyTrash)();
  };

  const selectFolder = (folder: FolderFilter) => {
    setTrashOpen(false);
    setSelectedFolder(folder);
  };

  const visibleScenes = filterScenes(scenes, selectedFolder, query);

  return (
    <div className={styles.page}>
      <SkyBackdrop />
      <header className={styles.header}>
        <Link href={routes.home} className={styles.logo}>
          <Cloud variant="small" className={styles.logoMark} />
          {APP_NAME}
        </Link>
        <input
          className={styles.search}
          type="search"
          placeholder="Search drawings"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <GitHubLink />
        <ThemeToggle />
        <AccountButton />
        <button onClick={() => fileInput.current?.click()}>Open file</button>
        <input
          ref={fileInput}
          type="file"
          accept=".excalidraw,.json,application/json"
          hidden
          onChange={(event) => {
            void handleImport(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <button onClick={() => setTemplatesOpen(true)}>Templates</button>
        <button className={styles.primary} onClick={handleNewDrawing}>
          New drawing
        </button>
      </header>

      <div className={styles.body}>
        <FolderList
          folders={folders}
          selected={selectedFolder}
          onSelect={selectFolder}
          onCreate={() => void handleCreateFolder()}
          onRename={(folder) => void handleRenameFolder(folder)}
          onDelete={(folder) => void handleDeleteFolder(folder)}
          trashCount={trash.length}
          trashOpen={trashOpen}
          onOpenTrash={() => setTrashOpen(true)}
        >
          <SafetyPanel
            onRestored={(message) => void runAndReload(async () => setNotice({ message }))()}
            onError={(message) => setNotice({ message })}
          />
        </FolderList>

        <main className={styles.main}>
          {trashOpen ? (
            <TrashView
              scenes={trash}
              now={loadedAt}
              onRestore={(s) => void runAndReload(() => restoreSceneFromTrash(s.id))()}
              onDeleteForever={(s) => void handleDeleteForever(s)}
              onEmpty={() => void handleEmptyTrash()}
            />
          ) : loaded && visibleScenes.length === 0 ? (
            <p className={styles.emptyState}>
              {query ? "No drawings match your search." : "No drawings here yet. Create one to get started."}
            </p>
          ) : (
            <div className={styles.grid}>
              {visibleScenes.map((scene, index) => (
                <SceneCard
                  key={scene.id}
                  index={index}
                  scene={scene}
                  folders={folders}
                  onRename={(s) => void handleRenameScene(s)}
                  onDuplicate={(s) => void runAndReload(() => duplicateScene(s.id))()}
                  onMove={(s, folderId) => void runAndReload(() => moveScene(s.id, folderId))()}
                  onDelete={(s) => void handleTrashScene(s)}
                />
              ))}
            </div>
          )}
          {!trashOpen && (
            <p className={styles.footnote}>
              Drawings are saved in this browser. Sign in to sync them across your devices, or download a backup.
            </p>
          )}
        </main>
      </div>
      {notice && (
        <div className={styles.notice} role="status">
          <span>{notice.message}</span>
          {notice.undo && (
            <button
              onClick={() => {
                void notice.undo?.();
                setNotice(null);
              }}
            >
              Undo
            </button>
          )}
          <button
            className={styles.iconButton}
            onClick={() => setNotice(null)}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}
      {templatesOpen && (
        <TemplatePicker onPick={(template) => void handleTemplate(template)} onClose={() => setTemplatesOpen(false)} />
      )}
      {dialog}
    </div>
  );
}
