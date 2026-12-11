import { describe, expect, it } from "vitest";
import { planSync, shouldApplyRemote } from "../cloud/syncPlan";

describe("planSync", () => {
  it("uploads drawings the account doesn't have and downloads ones this device lacks", () => {
    const plan = planSync([{ id: "here", updatedAt: 1 }], [{ id: "there", updatedAt: 1 }]);
    expect(plan).toEqual({ upload: ["here"], download: ["there"], deleteHere: [] });
  });

  it("keeps the newer copy of a drawing on both sides", () => {
    const plan = planSync(
      [
        { id: "newer-here", updatedAt: 5 },
        { id: "newer-there", updatedAt: 1 },
        { id: "same", updatedAt: 3 },
      ],
      [
        { id: "newer-here", updatedAt: 2 },
        { id: "newer-there", updatedAt: 4 },
        { id: "same", updatedAt: 3 },
      ],
    );
    expect(plan).toEqual({ upload: ["newer-here"], download: ["newer-there"], deleteHere: [] });
  });

  it("deletes here what was deleted for good elsewhere", () => {
    const plan = planSync([{ id: "gone", updatedAt: 1 }], [{ id: "gone", updatedAt: 2, deletedForever: true }]);
    expect(plan.deleteHere).toEqual(["gone"]);
  });

  it("brings a deleted drawing back when it was edited here afterwards", () => {
    const plan = planSync([{ id: "revived", updatedAt: 9 }], [{ id: "revived", updatedAt: 2, deletedForever: true }]);
    expect(plan).toEqual({ upload: ["revived"], download: [], deleteHere: [] });
  });

  it("ignores deletion markers for drawings this device never had", () => {
    expect(planSync([], [{ id: "old", updatedAt: 1, deletedForever: true }])).toEqual({ upload: [], download: [], deleteHere: [] });
  });
});

describe("shouldApplyRemote", () => {
  it("applies newer remote copies only", () => {
    expect(shouldApplyRemote({ id: "a", updatedAt: 2 }, { id: "a", updatedAt: 1 })).toBe(true);
    expect(shouldApplyRemote({ id: "a", updatedAt: 1 }, { id: "a", updatedAt: 1 })).toBe(false);
    expect(shouldApplyRemote({ id: "a", updatedAt: 1 }, { id: "a", updatedAt: 3 })).toBe(false);
  });

  it("adds new drawings but not deletion markers for unknown ones", () => {
    expect(shouldApplyRemote({ id: "a", updatedAt: 1 }, undefined)).toBe(true);
    expect(shouldApplyRemote({ id: "a", updatedAt: 1, deletedForever: true }, undefined)).toBe(false);
  });
});
