"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { APP_NAME } from "@/lib/config";
import { filterScenes, type FolderFilter } from "@/lib/dashboard";
import { createFolder, deleteFolder, listFolders, renameFolder } from "@/lib/folders";
import { importDrawingFile } from "@/lib/importFile";
import { routes } from "@/lib/routes";
import { GitHubLink } from "@/components/ui/GitHubLink";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useDialog } from "@/components/ui/useDialog";
import {
  createScene,
  deleteScene,
  duplicateScene,
  listScenes,
  moveScene,
  renameScene,
} from "@/lib/scenes";
import type { Folder, FolderId, SceneMeta } from "@/lib/types";
import styles from "./Dashboard.module.css";
import { FolderList } from "./FolderList";
import { SceneCard } from "./SceneCard";

type DashboardData = { scenes: SceneMeta[]; folders: Folder[] };

async function loadDashboardData(): Promise<DashboardData> {
  const [scenes, folders] = await Promise.all([listScenes(), listFolders()]);
  return { scenes, folders };
}

export function Dashboard() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [scenes, setScenes] = useState<SceneMeta[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<FolderFilter>("all");
  const [query, setQuery] = useState("");
  const [loaded, setLoaded] = useState(false);
  const { dialog, askText, askConfirm } = useDialog();

  const showData = useCallback((data: DashboardData) => {
    setScenes(data.scenes);
    setFolders(data.folders);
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
  }, [showData]);

  // New drawings go into the folder being viewed, if any.
  const currentFolderId: FolderId | null = selectedFolder === "all" ? null : selectedFolder;

  const handleNewDrawing = async () => {
    const scene = await createScene({ folderId: currentFolderId });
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

  const handleDeleteScene = async (scene: SceneMeta) => {
    const confirmed = await askConfirm({
      title: `Delete "${scene.name}"?`,
      message: "This can't be undone.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (confirmed) await runAndReload(() => deleteScene(scene.id))();
  };

  const visibleScenes = filterScenes(scenes, selectedFolder, query);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href={routes.home} className={styles.logo}>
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
        <button className={styles.primary} onClick={handleNewDrawing}>
          New drawing
        </button>
      </header>

      <div className={styles.body}>
        <FolderList
          folders={folders}
          selected={selectedFolder}
          onSelect={setSelectedFolder}
          onCreate={() => void handleCreateFolder()}
          onRename={(folder) => void handleRenameFolder(folder)}
          onDelete={(folder) => void handleDeleteFolder(folder)}
        />

        <main className={styles.main}>
          {loaded && visibleScenes.length === 0 ? (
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
                  onDelete={(s) => void handleDeleteScene(s)}
                />
              ))}
            </div>
          )}
          <p className={styles.footnote}>
            Drawings are saved in this browser only. Use the editor&apos;s menu to save a copy as a file.
          </p>
        </main>
      </div>
      {dialog}
    </div>
  );
}
