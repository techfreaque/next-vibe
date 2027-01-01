import { closeSync, openSync, readSync } from "node:fs";

const kept = new Map<string, number>();
let buffer = Buffer.allocUnsafeSlow(16 * 1024);

/** Closes the file. The next read opens it again. */
export function releaseProcFile(path: string): void {
  const fd = kept.get(path);
  if (fd !== undefined) {
    kept.delete(path);
    closeSync(fd);
  }
}

/**
 * Current text of a counter file in /proc or /sys. The lag monitors read about
 * ten of them on every tick. Read on the spot from a file that stays open, one
 * tick costs a third of the CPU that the thread pool needed for it.
 * Only for files that the kernel prints in one piece (not /proc/vmstat), so
 * one read has all of it. Undefined when it cannot be read: other platforms,
 * restricted containers, a thread that ended.
 */
export function readProcFile(path: string): string | undefined {
  try {
    let fd = kept.get(path);
    if (fd === undefined) {
      fd = openSync(path, "r");
      kept.set(path, fd);
    }
    let bytes = readSync(fd, buffer, 0, buffer.length, 0);
    while (bytes === buffer.length) {
      buffer = Buffer.allocUnsafeSlow(buffer.length * 2);
      bytes = readSync(fd, buffer, 0, buffer.length, 0);
    }
    return buffer.toString("latin1", 0, bytes);
  } catch {
    releaseProcFile(path);
    return undefined;
  }
}
