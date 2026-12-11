// Browser-only: keeps a signed-in user's drawings the same on every device.
// Each drawing is stored under users/{uid}/drawings/{id}: a small document
// with its details, plus its content in compressed parts. Images live under
// users/{uid}/files. The newest edit wins, drawing by drawing.
import type { BinaryFiles } from "@excalidraw/excalidraw/types";
import type { Firestore } from "firebase/firestore";
import { getFiles, saveFiles } from "../files";
import { ensureFolder, listFolders } from "../folders";
import { loadFirestore } from "../firebase/client";
import { getImageFileIds } from "../sceneState";
import { deleteSceneForever, getScene, listAllScenes, putScene, subscribeToSceneChanges } from "../scenes";
import type { SceneContent, SceneId, SceneMeta, StoredFile } from "../types";
import { joinParts, packValue, splitIntoParts, unpackValue } from "./codec";
import { planSync, shouldApplyRemote, type RemoteStamp } from "./syncPlan";

export type SyncStatus = "off" | "syncing" | "synced" | "offline" | "error";

/** Waits for editing to pause before uploading, to keep database writes low. */
const UPLOAD_DELAY_MS = 4000;

/** The details document of a drawing in the account. */
interface RemoteDrawing {
  name: string;
  folderId: string | null;
  folderName: string | null;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  thumbnail: string | null;
  roomId: string | null;
  /** Content parts are named `${partsKey}-${index}`, so a new upload never mixes with the old one. */
  partsKey: string;
  partCount: number;
  fileIds: string[];
  deletedForever?: boolean;
}

// ---------- Status, for the account button ----------

let status: SyncStatus = "off";
const statusListeners = new Set<() => void>();

function setStatus(next: SyncStatus): void {
  if (status === next) return;
  status = next;
  for (const listener of statusListeners) listener();
}

export function getSyncStatus(): SyncStatus {
  return status;
}

export function subscribeToSyncStatus(listener: () => void): () => void {
  statusListeners.add(listener);
  return () => statusListeners.delete(listener);
}

// ---------- Sync ----------

/** Starts syncing for this account. Returns a function that stops it. */
export function startCloudSync(uid: string): () => void {
  let stopped = false;
  const stops: Array<() => void> = [];
  const timers = new Map<SceneId, ReturnType<typeof setTimeout>>();
  // The updatedAt of each drawing as last uploaded or downloaded, to skip echoes.
  const lastSynced = new Map<SceneId, number>();
  const uploadedFiles = new Set<string>();
  // One operation at a time, so an upload and a download of the same drawing can't interleave.
  let queue: Promise<void> = Promise.resolve();
  let pending = 0;

  const run = (task: (db: Firestore) => Promise<void>) => {
    pending++;
    setStatus(navigator.onLine ? "syncing" : "offline");
    queue = queue
      .then(async () => {
        if (!stopped) await task(await loadFirestore());
      })
      .catch((error) => {
        console.error("Cloud sync failed", error);
        setStatus("error");
      })
      .finally(() => {
        pending--;
        if (pending === 0 && !stopped && status !== "error") setStatus(navigator.onLine ? "synced" : "offline");
      });
  };

  const start = async () => {
    const db = await loadFirestore();
    const { collection, getDocs, onSnapshot } = await import("firebase/firestore");
    if (stopped) return;
    const drawings = collection(db, "users", uid, "drawings");

    const remote = await getDocs(drawings);
    const stamps: RemoteStamp[] = remote.docs.map((snapshot) => stampOf(snapshot.id, snapshot.data() as RemoteDrawing));
    const remoteById = new Map(remote.docs.map((snapshot) => [snapshot.id, snapshot.data() as RemoteDrawing]));
    const plan = planSync(await listAllScenes(), stamps);
    for (const id of plan.upload) run((db) => upload(db, id));
    for (const id of plan.download) run((db) => download(db, id, remoteById.get(id)!));
    for (const id of plan.deleteHere) run(() => removeHere(id));
    if (pending === 0) setStatus("synced");

    // Changes made on other devices while this one is open.
    stops.push(
      onSnapshot(drawings, (snapshot) => {
        for (const change of snapshot.docChanges()) {
          if (change.type === "removed" || change.doc.metadata.hasPendingWrites) continue;
          const data = change.doc.data() as RemoteDrawing;
          const id = change.doc.id;
          run(async (db) => {
            const local = (await getScene(id)) ?? undefined;
            if (!shouldApplyRemote(stampOf(id, data), local)) return;
            if (data.deletedForever) await removeHere(id);
            else await download(db, id, data);
          });
        }
      }),
    );

    // Edits made here.
    stops.push(
      subscribeToSceneChanges(({ id, kind, source }) => {
        if (source === "remote") return;
        clearTimeout(timers.get(id));
        if (kind === "deleted") {
          run((db) => markDeletedForever(db, id));
          return;
        }
        timers.set(
          id,
          setTimeout(() => run((db) => upload(db, id)), UPLOAD_DELAY_MS),
        );
      }),
    );

    const showConnection = () => {
      if (pending === 0) setStatus(navigator.onLine ? "synced" : "offline");
    };
    window.addEventListener("online", showConnection);
    window.addEventListener("offline", showConnection);
    stops.push(() => {
      window.removeEventListener("online", showConnection);
      window.removeEventListener("offline", showConnection);
    });
  };

  // ----- Operations -----

  const upload = async (db: Firestore, id: SceneId) => {
    const scene = await getScene(id);
    if (!scene || lastSynced.get(id) === scene.updatedAt) return;
    const { doc, getDoc, setDoc, deleteDoc } = await import("firebase/firestore");
    const details = doc(db, "users", uid, "drawings", id);
    const previous = (await getDoc(details)).data() as RemoteDrawing | undefined;

    const fileIds = getImageFileIds(scene.elements);
    await uploadFiles(db, fileIds);

    const content: SceneContent = { elements: scene.elements, appState: scene.appState };
    const parts = splitIntoParts(packValue(content));
    const partsKey = String(scene.updatedAt);
    // Parts first, then the details that point at them: other devices never see half an upload.
    await Promise.all(parts.map((data, index) => setDoc(doc(details, "parts", `${partsKey}-${index}`), { data })));
    const folderName = scene.folderId
      ? ((await listFolders()).find((folder) => folder.id === scene.folderId)?.name ?? null)
      : null;
    const remote: RemoteDrawing = {
      name: scene.name,
      folderId: scene.folderId,
      folderName,
      createdAt: scene.createdAt,
      updatedAt: scene.updatedAt,
      deletedAt: scene.deletedAt ?? null,
      thumbnail: scene.thumbnail,
      roomId: scene.roomId ?? null,
      partsKey,
      partCount: parts.length,
      fileIds,
    };
    await setDoc(details, remote);
    lastSynced.set(id, scene.updatedAt);

    if (previous && previous.partsKey !== partsKey) {
      await Promise.all(
        range(previous.partCount).map((index) => deleteDoc(doc(details, "parts", `${previous.partsKey}-${index}`))),
      );
    }
  };

  const uploadFiles = async (db: Firestore, fileIds: readonly string[]) => {
    const { doc, getDoc, setDoc } = await import("firebase/firestore");
    for (const file of await getFiles(fileIds.filter((id) => !uploadedFiles.has(id)))) {
      const details = doc(db, "users", uid, "files", file.id);
      if (!(await getDoc(details)).exists()) {
        const parts = splitIntoParts(packValue(file));
        await Promise.all(parts.map((data, index) => setDoc(doc(details, "parts", String(index)), { data })));
        await setDoc(details, { partCount: parts.length });
      }
      uploadedFiles.add(file.id);
    }
  };

  const download = async (db: Firestore, id: SceneId, remote: RemoteDrawing) => {
    const { doc, getDoc } = await import("firebase/firestore");
    const details = doc(db, "users", uid, "drawings", id);
    const parts = await Promise.all(
      range(remote.partCount).map(async (index) => {
        const part = await getDoc(doc(details, "parts", `${remote.partsKey}-${index}`));
        if (!part.exists()) throw new Error(`Part ${index} of drawing ${id} is missing`);
        return (part.data() as { data: string }).data;
      }),
    );
    const content = unpackValue<SceneContent>(joinParts(parts));
    await downloadFiles(db, remote.fileIds);
    if (remote.folderId && remote.folderName) await ensureFolder({ id: remote.folderId, name: remote.folderName });

    const meta: SceneMeta = {
      id,
      name: remote.name,
      folderId: remote.folderId,
      createdAt: remote.createdAt,
      updatedAt: remote.updatedAt,
      thumbnail: remote.thumbnail,
      deletedAt: remote.deletedAt,
      roomId: remote.roomId,
    };
    lastSynced.set(id, remote.updatedAt);
    await putScene(meta, content, { fromAccount: true });
  };

  const downloadFiles = async (db: Firestore, fileIds: readonly string[]) => {
    const have = new Set<string>((await getFiles(fileIds)).map((file) => file.id));
    const { doc, getDoc } = await import("firebase/firestore");
    const fetched: StoredFile[] = [];
    for (const fileId of fileIds.filter((id) => !have.has(id))) {
      const details = doc(db, "users", uid, "files", fileId);
      const info = (await getDoc(details)).data() as { partCount: number } | undefined;
      if (!info) continue; // Not uploaded yet; the drawing still opens, without this image.
      const parts = await Promise.all(
        range(info.partCount).map(async (index) => ((await getDoc(doc(details, "parts", String(index)))).data() as { data: string }).data),
      );
      fetched.push(unpackValue<StoredFile>(joinParts(parts)));
      uploadedFiles.add(fileId);
    }
    if (fetched.length > 0) await saveFiles(Object.fromEntries(fetched.map((file) => [file.id, file])) as BinaryFiles);
  };

  /** Leaves a small marker instead of deleting, so other devices learn it was deleted. */
  const markDeletedForever = async (db: Firestore, id: SceneId) => {
    const { doc, getDoc, setDoc, deleteDoc } = await import("firebase/firestore");
    const details = doc(db, "users", uid, "drawings", id);
    const previous = (await getDoc(details)).data() as RemoteDrawing | undefined;
    if (!previous) return;
    const now = Date.now();
    await setDoc(details, { ...previous, updatedAt: now, deletedForever: true, thumbnail: null, partCount: 0 });
    lastSynced.set(id, now);
    await Promise.all(
      range(previous.partCount).map((index) => deleteDoc(doc(details, "parts", `${previous.partsKey}-${index}`))),
    );
  };

  const removeHere = async (id: SceneId) => {
    lastSynced.delete(id);
    if (await getScene(id)) await deleteSceneForever(id, { fromAccount: true });
  };

  start().catch((error) => {
    console.error("Cloud sync couldn't start", error);
    setStatus("error");
  });

  return () => {
    stopped = true;
    for (const timer of timers.values()) clearTimeout(timer);
    for (const stop of stops) stop();
    setStatus("off");
  };
}

function stampOf(id: SceneId, remote: RemoteDrawing): RemoteStamp {
  return { id, updatedAt: remote.updatedAt, deletedForever: remote.deletedForever };
}

function range(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index);
}
