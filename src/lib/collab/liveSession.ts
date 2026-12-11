// Browser-only: the Firestore side of drawing together. Each shape is one
// document under rooms/{roomId}/elements, so people editing different shapes
// never overwrite each other. Images live under rooms/{roomId}/files, and
// each person's cursor under rooms/{roomId}/presence/{uid}.
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { Firestore } from "firebase/firestore";
import type { Account } from "../account";
import { joinParts, packValue, splitIntoParts, unpackValue } from "../cloud/codec";
import { loadFirestore } from "../firebase/client";
import type { StoredFile } from "../types";
import { chunk, colorForUser, elementsToSend, isPresenceFresh } from "./room";

export interface Peer {
  uid: string;
  name: string;
  photoUrl: string | null;
  color: { background: string; stroke: string };
  pointer: { x: number; y: number; tool: "pointer" | "laser" } | null;
  button: "up" | "down";
  selectedIds: string[];
  updatedAt: number;
}

export interface LiveSessionEvents {
  /** Shapes changed by others (including deleted ones, marked isDeleted). */
  onElements: (elements: ExcalidrawElement[]) => void;
  /** The room's drawing has arrived and been passed to onElements; edits can be sent from now on. */
  onReady: () => void;
  /** Everyone else currently in the room. */
  onPeers: (peers: Peer[]) => void;
  /** The room was ended by its owner, or this account lost access. */
  onEnded: () => void;
}

export interface LiveSession {
  sendElements: (elements: readonly ExcalidrawElement[]) => void;
  sendFiles: (files: readonly StoredFile[]) => void;
  fetchFiles: (fileIds: readonly string[]) => Promise<StoredFile[]>;
  sendPointer: (pointer: Peer["pointer"], button: Peer["button"], selectedIds: string[]) => void;
  hasPeers: () => boolean;
  leave: () => void;
}

/** Cursors are re-announced this often, so a quiet person doesn't look gone. */
const HEARTBEAT_MS = 20_000;
/** Comfortably under Firestore's limit of 500 writes per batch. */
const BATCH_SIZE = 400;

interface ElementDocument {
  data: string;
  version: number;
  by: string;
}

export function joinLiveSession(roomId: string, account: Account, events: LiveSessionEvents): LiveSession {
  // The version of each shape as last sent or received, so nothing is sent twice or echoed back.
  const knownVersions = new Map<string, number>();
  const sentFiles = new Set<string>();
  const peers = new Map<string, Peer>();
  const stops: Array<() => void> = [];
  let left = false;
  let ended = false;
  // Nothing is sent until the room's own drawing has arrived, so an old copy here can't overwrite newer shapes.
  let ready = false;
  // Writes go one after another, so a slow write can't land after a newer one.
  let queue: Promise<void> = Promise.resolve();
  const dbReady = loadFirestore();

  const enqueue = (task: (db: Firestore) => Promise<void>) => {
    queue = queue
      .then(async () => {
        if (!left) await task(await dbReady);
      })
      .catch((error) => console.error("Live collaboration write failed", error));
  };

  const end = () => {
    if (ended) return;
    ended = true;
    events.onEnded();
  };

  const myPresence = (): Omit<Peer, "uid"> => ({
    name: account.name.slice(0, 100),
    photoUrl: account.photoUrl,
    color: colorForUser(account.uid),
    pointer: null,
    button: "up",
    selectedIds: [],
    updatedAt: Date.now(),
  });
  let presence = myPresence();

  const writePresence = () =>
    enqueue(async (db) => {
      const { doc, setDoc } = await import("firebase/firestore");
      await setDoc(doc(db, "rooms", roomId, "presence", account.uid), { ...presence, updatedAt: Date.now() });
    });

  const listen = async () => {
    const db = await dbReady;
    const { collection, onSnapshot } = await import("firebase/firestore");
    if (left) return;

    stops.push(
      onSnapshot(
        collection(db, "rooms", roomId, "elements"),
        (snapshot) => {
          const changed: ExcalidrawElement[] = [];
          for (const change of snapshot.docChanges()) {
            // Our own writes show up here too; they're already on screen.
            if (change.type === "removed" || change.doc.metadata.hasPendingWrites) continue;
            const stored = change.doc.data() as ElementDocument;
            if (knownVersions.get(change.doc.id) === stored.version) continue;
            knownVersions.set(change.doc.id, stored.version);
            changed.push(JSON.parse(stored.data) as ExcalidrawElement);
          }
          if (changed.length > 0) events.onElements(changed);
          if (!ready) {
            ready = true;
            events.onReady();
          }
        },
        end,
      ),
    );

    stops.push(
      onSnapshot(
        collection(db, "rooms", roomId, "presence"),
        (snapshot) => {
          for (const change of snapshot.docChanges()) {
            if (change.doc.id === account.uid) continue;
            if (change.type === "removed") peers.delete(change.doc.id);
            else peers.set(change.doc.id, { uid: change.doc.id, ...(change.doc.data() as Omit<Peer, "uid">) });
          }
          events.onPeers(freshPeers());
        },
        end,
      ),
    );

    writePresence();
    const heartbeat = setInterval(() => {
      writePresence();
      // Drops people whose last word is too old (they closed the tab without saying so).
      events.onPeers(freshPeers());
    }, HEARTBEAT_MS);
    stops.push(() => clearInterval(heartbeat));
  };

  const freshPeers = () => [...peers.values()].filter((peer) => isPresenceFresh(peer.updatedAt, Date.now()));

  const sendElements = (elements: readonly ExcalidrawElement[]) => {
    if (!ready) return;
    const toSend = elementsToSend(elements, knownVersions);
    if (toSend.length === 0) return;
    // Claimed now, so the next change doesn't send the same versions again.
    for (const element of toSend) knownVersions.set(element.id, element.version);
    enqueue(async (db) => {
      const { doc, writeBatch } = await import("firebase/firestore");
      for (const group of chunk(toSend, BATCH_SIZE)) {
        const batch = writeBatch(db);
        for (const element of group) {
          const stored: ElementDocument = { data: JSON.stringify(element), version: element.version, by: account.uid };
          batch.set(doc(db, "rooms", roomId, "elements", element.id), stored);
        }
        await batch.commit();
      }
    });
  };

  const sendFiles = (files: readonly StoredFile[]) => {
    const toSend = files.filter((file) => !sentFiles.has(file.id));
    if (toSend.length === 0) return;
    for (const file of toSend) sentFiles.add(file.id);
    enqueue(async (db) => {
      const { doc, getDoc, setDoc } = await import("firebase/firestore");
      for (const file of toSend) {
        const details = doc(db, "rooms", roomId, "files", file.id);
        if ((await getDoc(details)).exists()) continue;
        const parts = splitIntoParts(packValue(file));
        // Parts first, so nobody reads a file that's only half there.
        await Promise.all(parts.map((data, index) => setDoc(doc(details, "parts", String(index)), { data })));
        await setDoc(details, { partCount: parts.length, by: account.uid });
      }
    });
  };

  const fetchFiles = async (fileIds: readonly string[]) => {
    const db = await dbReady;
    const { doc, getDoc } = await import("firebase/firestore");
    const fetched: StoredFile[] = [];
    for (const fileId of fileIds) {
      const details = doc(db, "rooms", roomId, "files", fileId);
      const info = (await getDoc(details)).data() as { partCount: number } | undefined;
      if (!info) continue; // Still uploading; asked for again on the next change.
      const parts = await Promise.all(
        Array.from({ length: info.partCount }, async (_, index) => {
          const part = await getDoc(doc(details, "parts", String(index)));
          return (part.data() as { data: string }).data;
        }),
      );
      fetched.push(unpackValue<StoredFile>(joinParts(parts)));
      sentFiles.add(fileId);
    }
    return fetched;
  };

  const sendPointer = (pointer: Peer["pointer"], button: Peer["button"], selectedIds: string[]) => {
    presence = { ...presence, pointer, button, selectedIds };
    writePresence();
  };

  const leave = () => {
    if (left) return;
    for (const stop of stops) stop();
    // Says goodbye directly (the queue stops once we've left).
    void dbReady.then(async (db) => {
      const { doc, deleteDoc } = await import("firebase/firestore");
      await deleteDoc(doc(db, "rooms", roomId, "presence", account.uid)).catch(() => undefined);
    });
    left = true;
  };

  listen().catch((error) => {
    console.error("Couldn't join the live drawing", error);
    end();
  });

  return { sendElements, sendFiles, fetchFiles, sendPointer, hasPeers: () => freshPeers().length > 0, leave };
}
