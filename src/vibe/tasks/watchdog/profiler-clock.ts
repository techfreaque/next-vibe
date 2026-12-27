/**
 * JavaScriptCore reports Linux sampling timestamps in CLOCK_MONOTONIC
 * seconds. Bun's performance.now() has a process-local origin instead.
 */
export interface ProfilerClockReading {
  monotonicMs: number;
  offsetMinMs: number;
  offsetMaxMs: number;
}

type ReadProfilerClock = () => ProfilerClockReading | undefined;
let clock: Promise<ReadProfilerClock | undefined> | undefined;

export function loadProfilerClock(): Promise<ReadProfilerClock | undefined> {
  clock ??= openProfilerClock();
  return clock;
}

async function openProfilerClock(): Promise<ReadProfilerClock | undefined> {
  if (process.platform !== "linux" || typeof Bun === "undefined") {
    return undefined;
  }
  try {
    const { dlopen } = await import("bun:ffi");
    const libc = dlopen("libc.so.6", {
      clock_gettime: { args: ["i32", "ptr"], returns: "i32" },
    });
    const timestamp = new BigInt64Array(2);
    const monotonic = 1;
    return (): ProfilerClockReading | undefined => {
      const before = Date.now();
      if (libc.symbols.clock_gettime(monotonic, timestamp) !== 0) {
        return undefined;
      }
      const after = Date.now();
      const monotonicMs =
        Number(timestamp[0]) * 1000 + Number(timestamp[1]) / 1_000_000;
      return {
        monotonicMs,
        offsetMinMs: before - monotonicMs,
        offsetMaxMs: after + 1 - monotonicMs,
      };
    };
  } catch {
    return undefined;
  }
}
