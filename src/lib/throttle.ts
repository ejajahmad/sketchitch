export type Throttled<Args extends unknown[]> = {
  (...args: Args): void;
  cancel: () => void;
};

/**
 * Runs at most once every `waitMs`, always with the latest arguments, and
 * once more at the end so the final call is never lost (unlike debounce,
 * it keeps running during a long burst, e.g. while dragging a shape).
 */
export function throttle<Args extends unknown[]>(fn: (...args: Args) => void, waitMs: number): Throttled<Args> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pendingArgs: Args | null = null;
  let lastRun = -Infinity;

  const run = () => {
    timer = null;
    if (!pendingArgs) return;
    const args = pendingArgs;
    pendingArgs = null;
    lastRun = Date.now();
    fn(...args);
  };

  const throttled = (...args: Args) => {
    pendingArgs = args;
    if (timer) return;
    const wait = Math.max(0, lastRun + waitMs - Date.now());
    timer = setTimeout(run, wait);
  };
  throttled.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    pendingArgs = null;
  };
  return throttled;
}
