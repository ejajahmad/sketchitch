// Browser-only: the room records behind live collaboration, stored at
// rooms/{roomId}. Who may read or change them is enforced by firestore.rules.
import type { Account } from "../account";
import { loadFirestore } from "../firebase/client";
import { chunk, createRoomId, type RoomAccess } from "./room";

export interface Room extends RoomAccess {
  id: string;
  name: string;
  ownerName: string;
  createdAt: number;
}

/** The parts of a room stored in its document (the id is the document's name). */
type RoomDocument = Omit<Room, "id">;

/** Everything a room holds besides its own document. */
export const ROOM_COLLECTIONS = ["elements", "files", "presence"] as const;

export async function createRoom(owner: Account, name: string): Promise<Room> {
  const [db, { doc, setDoc }] = await Promise.all([loadFirestore(), import("firebase/firestore")]);
  const room: Room = {
    id: createRoomId(),
    // Lengths match the limits in firestore.rules.
    name: name.slice(0, 200) || "Untitled",
    ownerUid: owner.uid,
    ownerName: owner.name.slice(0, 100),
    // Starts private: the owner chooses to turn the link on or invite people.
    linkEnabled: false,
    allowedEmails: [],
    createdAt: Date.now(),
  };
  const { id, ...stored } = room;
  await setDoc(doc(db, "rooms", id), stored satisfies RoomDocument);
  return room;
}

/** Calls `onRoom` with the room now and after every change; null once it's gone or access is lost. */
export function watchRoom(roomId: string, onRoom: (room: Room | null) => void): () => void {
  let stop: (() => void) | null = null;
  let stopped = false;
  void Promise.all([loadFirestore(), import("firebase/firestore")]).then(([db, { doc, onSnapshot }]) => {
    if (stopped) return;
    stop = onSnapshot(
      doc(db, "rooms", roomId),
      (snapshot) => onRoom(snapshot.exists() ? { id: roomId, ...(snapshot.data() as RoomDocument) } : null),
      () => onRoom(null),
    );
  });
  return () => {
    stopped = true;
    stop?.();
  };
}

export async function updateRoomAccess(
  roomId: string,
  change: Partial<Pick<Room, "linkEnabled" | "allowedEmails" | "name">>,
): Promise<void> {
  const [db, { doc, updateDoc }] = await Promise.all([loadFirestore(), import("firebase/firestore")]);
  await updateDoc(doc(db, "rooms", roomId), change);
}

/** Thrown when the room doesn't exist or this account isn't allowed in. */
export class RoomUnavailableError extends Error {
  constructor() {
    super("Room unavailable");
  }
}

export async function getRoom(roomId: string): Promise<Room> {
  const [db, { doc, getDoc }] = await Promise.all([loadFirestore(), import("firebase/firestore")]);
  try {
    const snapshot = await getDoc(doc(db, "rooms", roomId));
    if (!snapshot.exists()) throw new RoomUnavailableError();
    return { id: roomId, ...(snapshot.data() as RoomDocument) };
  } catch (error) {
    // The rules answer "permission denied" both for rooms that don't exist and rooms you can't enter.
    if (typeof error === "object" && error && "code" in error && error.code === "permission-denied") {
      throw new RoomUnavailableError();
    }
    throw error;
  }
}

/**
 * Ends a room for everyone: removes what was drawn in it, then the room
 * itself. Everyone keeps their own copy of the drawing.
 */
export async function deleteRoom(roomId: string): Promise<void> {
  const [db, { collection, deleteDoc, doc, getDocs, writeBatch }] = await Promise.all([
    loadFirestore(),
    import("firebase/firestore"),
  ]);
  for (const name of ROOM_COLLECTIONS) {
    const snapshot = await getDocs(collection(db, "rooms", roomId, name));
    const refs = snapshot.docs.map((item) => item.ref);
    if (name === "files") {
      for (const fileDoc of snapshot.docs) {
        const parts = await getDocs(collection(fileDoc.ref, "parts"));
        refs.push(...parts.docs.map((part) => part.ref));
      }
    }
    // A write batch holds at most 500 operations.
    for (const group of chunk(refs, 400)) {
      const batch = writeBatch(db);
      for (const ref of group) batch.delete(ref);
      await batch.commit();
    }
  }
  await deleteDoc(doc(db, "rooms", roomId));
}
