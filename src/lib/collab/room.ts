// Live collaboration rooms: ids, invite links, who may join, and which
// edits still need sending. The Firestore side is in components/collab.
import { routes } from "../routes";

/** 128 random bits: the room id is what makes an invite link private, so it must be unguessable. */
export function createRoomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const ROOM_ID = /^[0-9a-f]{32}$/;
const HASH_KEY = "room=";

export function isRoomId(value: string): boolean {
  return ROOM_ID.test(value);
}

/** The id sits after "#", which browsers never send to a server. */
export function inviteUrl(origin: string, roomId: string): string {
  return `${origin}${routes.join}#${HASH_KEY}${roomId}`;
}

export function readInviteHash(hash: string): string | null {
  const value = hash.replace(/^#/, "");
  if (!value.startsWith(HASH_KEY)) return null;
  const id = value.slice(HASH_KEY.length);
  return isRoomId(id) ? id : null;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** A light check for typos; Firebase verifies the address itself at sign-in. */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

/** Adds an email to an invite list, once, keeping the list sorted. */
export function addInvite(list: readonly string[], email: string): string[] {
  const clean = normalizeEmail(email);
  return [...new Set([...list, clean])].sort();
}

export function removeInvite(list: readonly string[], email: string): string[] {
  const clean = normalizeEmail(email);
  return list.filter((item) => item !== clean);
}

export interface RoomAccess {
  ownerUid: string;
  linkEnabled: boolean;
  allowedEmails: readonly string[];
}

/** Mirrors firestore.rules, so the app can explain a refusal before asking the server. */
export function canJoinRoom(room: RoomAccess, user: { uid: string; email: string | null; emailVerified: boolean }): boolean {
  if (room.ownerUid === user.uid) return true;
  if (room.linkEnabled) return true;
  return user.emailVerified && user.email !== null && room.allowedEmails.includes(normalizeEmail(user.email));
}

interface Versioned {
  id: string;
  version: number;
  isDeleted?: boolean;
}

/**
 * Edits still to send: elements whose version differs from the one last sent
 * or received. Deleted elements the room never had are skipped.
 */
export function elementsToSend<T extends Versioned>(elements: readonly T[], known: ReadonlyMap<string, number>): T[] {
  return elements.filter((element) => {
    const knownVersion = known.get(element.id);
    if (knownVersion === undefined) return !element.isDeleted;
    return knownVersion !== element.version;
  });
}

/** Splits a list into groups of at most `size`, e.g. to stay under a write batch limit. */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  if (size <= 0) throw new Error("Chunk size must be positive");
  const groups: T[][] = [];
  for (let start = 0; start < items.length; start += size) groups.push(items.slice(start, start + size));
  return groups;
}

const CURSOR_COLORS = ["#e03131", "#2f9e44", "#1971c2", "#f08c00", "#9c36b5", "#0c8599", "#e8590c", "#5c7cfa"];

/** A steady colour per person, so everyone sees the same cursor colour for them. */
export function colorForUser(uid: string): { background: string; stroke: string } {
  let hash = 0;
  for (const char of uid) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const stroke = CURSOR_COLORS[hash % CURSOR_COLORS.length];
  return { background: `${stroke}33`, stroke };
}

/** Cursors from people who left without saying so disappear after this long. */
export const PRESENCE_TIMEOUT_MS = 60_000;

export function isPresenceFresh(updatedAt: number, now: number): boolean {
  return now - updatedAt < PRESENCE_TIMEOUT_MS;
}
