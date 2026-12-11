import { CaptureUpdateAction, reconcileElements, restoreElements } from "@excalidraw/excalidraw";
import type { RemoteExcalidrawElement } from "@excalidraw/excalidraw/data/reconcile";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { Collaborator, ExcalidrawImperativeAPI, SocketId } from "@excalidraw/excalidraw/types";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Account } from "@/lib/account";
import { joinLiveSession, type LiveSession, type Peer } from "@/lib/collab/liveSession";
import { watchRoom, type Room } from "@/lib/collab/roomStore";
import { getImageFileIds } from "@/lib/sceneState";
import { throttle } from "@/lib/throttle";

export type Collaboration =
  | { status: "off" }
  | { status: "live"; room: Room | null; peers: Peer[] }
  /** The owner stopped sharing, or this account was removed. */
  | { status: "ended" };

/** How often edits and cursor moves are sent while someone keeps changing things. */
const SEND_EVERY_MS = 200;
const POINTER_EVERY_MS = 120;

type PointerUpdate = { pointer: { x: number; y: number; tool: "pointer" | "laser" }; button: "down" | "up" };
type Senders = { scene: () => void; pointer: (update: PointerUpdate) => void };

/** Draws together with everyone in the room while `roomId` is set and someone is signed in. */
export function useCollaboration(api: ExcalidrawImperativeAPI | null, roomId: string | null, account: Account | null) {
  const [live, setLive] = useState<{ roomId: string; state: Collaboration } | null>(null);
  const senders = useRef<Senders | null>(null);

  useEffect(() => {
    if (!api || !roomId || !account) return;
    let room: Room | null = null;
    let peers: Peer[] = [];
    let ended = false;
    const show = () => setLive({ roomId, state: ended ? { status: "ended" } : { status: "live", room, peers } });

    const session = joinLiveSession(roomId, account, {
      onElements: (remote) => applyRemoteElements(api, session, remote),
      // Then whatever is only here (e.g. everything, in a room just started) goes to the room.
      onReady: () => senders.current?.scene(),
      onPeers: (next) => {
        peers = next;
        api.updateScene({ collaborators: toCollaborators(next) });
        show();
      },
      onEnded: () => {
        ended = true;
        api.updateScene({ collaborators: new Map() });
        show();
      },
    });
    const stopWatching = watchRoom(roomId, (next) => {
      room = next;
      show();
    });
    const scene = throttle(() => sendScene(api, session), SEND_EVERY_MS);
    const pointer = throttle((update: PointerUpdate) => sendPointer(api, session, update), POINTER_EVERY_MS);
    senders.current = { scene, pointer };

    window.addEventListener("pagehide", session.leave);
    return () => {
      window.removeEventListener("pagehide", session.leave);
      senders.current = null;
      scene.cancel();
      pointer.cancel();
      stopWatching();
      session.leave();
      api.updateScene({ collaborators: new Map() });
    };
  }, [api, roomId, account]);

  const onSceneChange = useCallback(() => senders.current?.scene(), []);
  const onPointerUpdate = useCallback((update: PointerUpdate) => senders.current?.pointer(update), []);

  const active = api && roomId && account && live?.roomId === roomId;
  const collaboration: Collaboration = active ? live.state : { status: "off" };
  return { collaboration, onSceneChange, onPointerUpdate };
}

function sendScene(api: ExcalidrawImperativeAPI, session: LiveSession): void {
  const elements = api.getSceneElementsIncludingDeleted() as readonly ExcalidrawElement[];
  session.sendElements(elements);
  const files = api.getFiles();
  const used = getImageFileIds(elements.filter((element) => !element.isDeleted));
  session.sendFiles(used.flatMap((id) => (files[id] ? [files[id]] : [])));
}

function sendPointer(api: ExcalidrawImperativeAPI, session: LiveSession, update: PointerUpdate): void {
  // Cursor moves are only worth sending when someone is there to see them.
  if (!session.hasPeers()) return;
  const selectedIds = Object.keys(api.getAppState().selectedElementIds);
  session.sendPointer(update.pointer, update.button, selectedIds);
}

/** Merges others' edits into the drawing, keeping whichever copy of each shape is newer. */
function applyRemoteElements(api: ExcalidrawImperativeAPI, session: LiveSession, remote: ExcalidrawElement[]): void {
  const restored = restoreElements(remote, null) as RemoteExcalidrawElement[];
  const merged = reconcileElements(api.getSceneElementsIncludingDeleted(), restored, api.getAppState());
  // Others' edits shouldn't land in this person's undo history.
  api.updateScene({ elements: merged, captureUpdate: CaptureUpdateAction.NEVER });

  const have = api.getFiles();
  const missing = getImageFileIds(remote.filter((element) => !element.isDeleted)).filter((id) => !have[id]);
  if (missing.length > 0) {
    void session.fetchFiles(missing).then((files) => {
      if (files.length > 0) api.addFiles(files);
    });
  }
}

function toCollaborators(peers: readonly Peer[]): Map<SocketId, Collaborator> {
  return new Map(
    peers.map((peer) => [
      peer.uid as SocketId,
      {
        id: peer.uid,
        username: peer.name,
        avatarUrl: peer.photoUrl ?? undefined,
        color: peer.color,
        pointer: peer.pointer ?? undefined,
        button: peer.button,
        selectedElementIds: Object.fromEntries(peer.selectedIds.map((id) => [id, true as const])),
      },
    ]),
  );
}
