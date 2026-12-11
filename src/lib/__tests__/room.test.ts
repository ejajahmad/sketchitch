import { describe, expect, it } from "vitest";
import {
  addInvite,
  canJoinRoom,
  chunk,
  colorForUser,
  createRoomId,
  elementsToSend,
  inviteUrl,
  isPresenceFresh,
  isRoomId,
  isValidEmail,
  PRESENCE_TIMEOUT_MS,
  readInviteHash,
  removeInvite,
} from "../collab/room";

describe("room ids and invite links", () => {
  it("creates unguessable, distinct ids", () => {
    const id = createRoomId();
    expect(isRoomId(id)).toBe(true);
    expect(createRoomId()).not.toBe(id);
  });

  it("puts the id after # so it never reaches a server", () => {
    const id = createRoomId();
    const url = inviteUrl("https://sketchitch.space", id);
    expect(url).toBe(`https://sketchitch.space/join#room=${id}`);
    expect(readInviteHash(new URL(url).hash)).toBe(id);
  });

  it("rejects broken or tampered invite hashes", () => {
    expect(readInviteHash("")).toBeNull();
    expect(readInviteHash("#room=abc")).toBeNull();
    expect(readInviteHash("#other=0123456789abcdef0123456789abcdef")).toBeNull();
    expect(readInviteHash("#room=0123456789ABCDEF0123456789ABCDEF")).toBeNull();
  });
});

describe("invites", () => {
  it("adds cleaned-up emails once, sorted", () => {
    expect(addInvite(["zed@x.com"], "  Amy@X.com ")).toEqual(["amy@x.com", "zed@x.com"]);
    expect(addInvite(["amy@x.com"], "AMY@x.com")).toEqual(["amy@x.com"]);
  });

  it("removes an email however it's typed", () => {
    expect(removeInvite(["amy@x.com", "zed@x.com"], "Amy@x.com")).toEqual(["zed@x.com"]);
  });

  it("catches obvious typos", () => {
    expect(isValidEmail("amy@x.com")).toBe(true);
    expect(isValidEmail("amy@x")).toBe(false);
    expect(isValidEmail("amy x@x.com")).toBe(false);
  });
});

describe("canJoinRoom", () => {
  const room = { ownerUid: "owner", linkEnabled: false, allowedEmails: ["bob@x.com"] };
  const person = (overrides: Partial<{ uid: string; email: string | null; emailVerified: boolean }>) => ({
    uid: "someone",
    email: null,
    emailVerified: true,
    ...overrides,
  });

  it("always lets the owner in", () => {
    expect(canJoinRoom(room, person({ uid: "owner" }))).toBe(true);
  });

  it("lets invited people in only with a verified address", () => {
    expect(canJoinRoom(room, person({ email: "Bob@x.com" }))).toBe(true);
    expect(canJoinRoom(room, person({ email: "bob@x.com", emailVerified: false }))).toBe(false);
    expect(canJoinRoom(room, person({ email: "eve@x.com" }))).toBe(false);
  });

  it("lets anyone in when the link is on", () => {
    expect(canJoinRoom({ ...room, linkEnabled: true }, person({}))).toBe(true);
  });
});

describe("elementsToSend", () => {
  it("sends new and changed shapes, not ones already in step", () => {
    const known = new Map([
      ["same", 2],
      ["changed", 1],
    ]);
    const elements = [
      { id: "same", version: 2 },
      { id: "changed", version: 3 },
      { id: "new", version: 1 },
    ];
    expect(elementsToSend(elements, known).map((element) => element.id)).toEqual(["changed", "new"]);
  });

  it("sends deletions of shapes the room has, but not of ones it never saw", () => {
    const known = new Map([["shared", 1]]);
    const elements = [
      { id: "shared", version: 2, isDeleted: true },
      { id: "scratch", version: 4, isDeleted: true },
    ];
    expect(elementsToSend(elements, known).map((element) => element.id)).toEqual(["shared"]);
  });
});

describe("chunk", () => {
  it("splits into groups of at most the size", () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([], 2)).toEqual([]);
  });

  it("rejects a size that would never finish", () => {
    expect(() => chunk([1], 0)).toThrow();
  });
});

describe("presence", () => {
  it("gives each person the same colour every time", () => {
    expect(colorForUser("abc")).toEqual(colorForUser("abc"));
    expect(colorForUser("abc").background).toBe(`${colorForUser("abc").stroke}33`);
  });

  it("forgets cursors that went quiet", () => {
    expect(isPresenceFresh(1000, 1000 + PRESENCE_TIMEOUT_MS - 1)).toBe(true);
    expect(isPresenceFresh(1000, 1000 + PRESENCE_TIMEOUT_MS)).toBe(false);
  });
});
