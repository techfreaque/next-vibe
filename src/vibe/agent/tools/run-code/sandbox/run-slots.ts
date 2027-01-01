/**
 * Who may run Python on this server, and when. Runs wait in one line. A run
 * that turns out to be long leaves the line's place for the next one: almost
 * every script needs a fraction of a second, and each of them waited up to two
 * minutes behind a single heavy one.
 */
import { clearTimeout, setTimeout } from "node:timers";

export interface RunSlotCapacity {
  /** Runs in the line's place at the same time. */
  readonly concurrentRuns: number;
  /** Long runs beside them. */
  readonly longRuns: number;
  /** A run is long after this many milliseconds. */
  readonly longRunAfterMs: number;
}

/** A run in the line's place. */
interface ShortRun {
  timer: ReturnType<typeof setTimeout>;
}

export class RunSlots {
  private short = new Set<ShortRun>();
  /** Long runs that still hold the line: every long place was taken. */
  private overdue: ShortRun[] = [];
  private long = 0;
  private reserved = 0;
  private waiters: (() => void)[] = [];

  constructor(private readonly capacity: RunSlotCapacity) {}

  get waiting(): number {
    return this.waiters.length;
  }

  /**
   * Take a place, or wait for one. Resolves to the function that gives it
   * back, or to null when `signal` ended the wait. `onQueued` hears the place
   * in line once.
   */
  async acquire(
    onQueued: ((position: number) => void) | undefined,
    signal: AbortSignal | undefined,
  ): Promise<(() => void) | null> {
    if (signal?.aborted) {
      return null;
    }
    if (this.short.size + this.reserved < this.capacity.concurrentRuns) {
      return this.start();
    }
    let onAbort: (() => void) | undefined;
    const admitted = await new Promise<boolean>((resolve) => {
      const waiter = (): void => {
        resolve(true);
      };
      this.waiters.push(waiter);
      onAbort = (): void => {
        const index = this.waiters.indexOf(waiter);
        if (index !== -1) {
          this.waiters.splice(index, 1);
          resolve(false);
        }
      };
      signal?.addEventListener("abort", onAbort, { once: true });
      onQueued?.(this.waiters.length);
    });
    if (onAbort) {
      signal?.removeEventListener("abort", onAbort);
    }
    if (!admitted) {
      return null;
    }
    this.reserved--;
    return this.start();
  }

  private start(): () => void {
    const run: ShortRun = {
      timer: setTimeout(() => {
        this.overdue.push(run);
        this.moveLongRuns();
      }, this.capacity.longRunAfterMs),
    };
    this.short.add(run);
    let released = false;
    return () => {
      if (released) {
        return;
      }
      released = true;
      clearTimeout(run.timer);
      this.overdue = this.overdue.filter((entry) => entry !== run);
      if (this.short.delete(run)) {
        this.admitNext();
      } else {
        this.long--;
        this.moveLongRuns();
      }
    };
  }

  private moveLongRuns(): void {
    while (this.long < this.capacity.longRuns) {
      const run = this.overdue.shift();
      if (!run) {
        return;
      }
      this.short.delete(run);
      this.long++;
      this.admitNext();
    }
  }

  /** Keeps the place for the waiter until its promise resumes. */
  private admitNext(): void {
    const next = this.waiters.shift();
    if (next) {
      this.reserved++;
      next();
    }
  }
}
