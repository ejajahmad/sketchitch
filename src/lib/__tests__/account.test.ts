import { describe, expect, it } from "vitest";
import { displayName, friendlyAuthError, safeNextPath, toAccount } from "../account";

describe("displayName", () => {
  it("prefers the profile name, then the email's first part", () => {
    expect(displayName(" Ada Lovelace ", "ada@x.com")).toBe("Ada Lovelace");
    expect(displayName(null, "ada@x.com")).toBe("ada");
    expect(displayName("  ", null)).toBe("Someone");
  });
});

describe("toAccount", () => {
  it("keeps what the app needs from a Firebase user", () => {
    const account = toAccount({ uid: "u1", email: "ada@x.com", emailVerified: true, displayName: null, photoURL: null });
    expect(account).toEqual({ uid: "u1", email: "ada@x.com", emailVerified: true, name: "ada", photoUrl: null });
  });
});

describe("safeNextPath", () => {
  it("allows same-site paths, including an invite hash", () => {
    expect(safeNextPath("/join#room=abc")).toBe("/join#room=abc");
  });

  it("refuses other sites and falls back to the drawings", () => {
    expect(safeNextPath(null)).toBe("/drawings");
    expect(safeNextPath("https://evil.example")).toBe("/drawings");
    expect(safeNextPath("//evil.example")).toBe("/drawings");
  });
});

describe("friendlyAuthError", () => {
  it("explains known problems in plain words", () => {
    expect(friendlyAuthError({ code: "auth/popup-blocked" })).toMatch(/blocked/);
    expect(friendlyAuthError({ code: "auth/expired-action-code" })).toMatch(/expired/);
  });

  it("has a fallback for anything else", () => {
    expect(friendlyAuthError(new Error("boom"))).toBe("Couldn't sign you in. Please try again.");
  });
});
