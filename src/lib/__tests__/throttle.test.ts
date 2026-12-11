import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { throttle } from "../throttle";

describe("throttle", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("runs at most once per wait during a burst, with the latest arguments", () => {
    const calls: number[] = [];
    const throttled = throttle((value: number) => calls.push(value), 100);
    for (let value = 1; value <= 5; value++) {
      throttled(value);
      vi.advanceTimersByTime(30);
    }
    // Calls at 0, 30, 60, 90, 120 ms: runs at 0 ms (1), 100 ms (latest: 4) and 200 ms (5).
    vi.advanceTimersByTime(200);
    expect(calls).toEqual([1, 4, 5]);
  });

  it("never loses the final call", () => {
    const calls: number[] = [];
    const throttled = throttle((value: number) => calls.push(value), 100);
    throttled(1);
    vi.advanceTimersByTime(0);
    throttled(2);
    vi.advanceTimersByTime(100);
    expect(calls).toEqual([1, 2]);
  });

  it("can be cancelled", () => {
    const calls: number[] = [];
    const throttled = throttle((value: number) => calls.push(value), 100);
    throttled(1);
    throttled.cancel();
    vi.advanceTimersByTime(500);
    expect(calls).toEqual([]);
  });
});
