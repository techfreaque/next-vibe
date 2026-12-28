/**
 * Hourly memory census of the production Next.js renderer.
 *
 * JavaScriptCore treats `BUN_JSC_forceRAMSize` (node-options.ts) as the
 * machine's memory. Once the process holds 80 % of it, every small allocation
 * round triggers a collection: prod S1 2026-12-26 crossed 6.5 of 8 GB after 35
 * hours and burned one extra core from 10:53 until the 16:29 deploy. No row
 * said so, because memory was only reported next to an event-loop stall.
 *
 * The census names the kind of memory that grows (strings, buffers, objects)
 * and which process-wide registries hold entries; the warning comes before the
 * threshold.
 */

import { allowProcessExit } from "../../core/utils/allow-process-exit";
import { BUN_RAM_SIZE_ENV } from "./node-options";

/** JavaScriptCore's own critical-memory share of its RAM size. */
const GC_CRITICAL_PCT = 80;
export const RENDERER_MEMORY_WARN_PCT = 70;
const CENSUS_INTERVAL_MS = 60 * 60 * 1000;
const TOP_TYPES = 14;
const TOP_REGISTRIES = 8;
const MIB = 1_048_576;

interface HeapCensus {
  heapSize: number;
  extraMemorySize: number;
  objectCount: number;
  objectTypeCounts: Record<string, number>;
}

export interface RendererMemoryCensus {
  uptimeMs: number;
  rssMb: number;
  budgetMb: number | null;
  budgetPct: number | null;
  gcCriticalPct: number;
  heapMb: number;
  /** Strings, buffers and other memory the heap owns outside its cells. */
  extraMemoryMb: number;
  arrayBuffersMb: number;
  objectCount: number;
  topTypes: string;
  registries: string;
}

/** Entry counts of the process-wide `__vibe*` maps, sets and arrays. */
export function registrySizes(
  scope: typeof globalThis | Record<string, ReadonlySet<string>>,
): string {
  const sizes: [string, number][] = [];
  for (const [name, value] of Object.entries(scope)) {
    if (!name.startsWith("__vibe")) {
      continue;
    }
    if (value instanceof Map || value instanceof Set) {
      sizes.push([name, value.size]);
    } else if (Array.isArray(value)) {
      sizes.push([name, value.length]);
    }
  }
  return sizes
    .filter(([, size]) => size > 0)
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, TOP_REGISTRIES)
    .map(([name, size]) => `${name}=${size}`)
    .join(" ");
}

export function rendererMemoryCensus(
  heap: HeapCensus,
  memory: Pick<NodeJS.MemoryUsage, "rss" | "arrayBuffers">,
  ramSize: string | undefined,
  uptimeMs: number,
  registries: string,
): RendererMemoryCensus {
  const budget = Number(ramSize);
  const hasBudget = Number.isFinite(budget) && budget > 0;
  return {
    uptimeMs: Math.round(uptimeMs),
    rssMb: Math.round(memory.rss / MIB),
    budgetMb: hasBudget ? Math.round(budget / MIB) : null,
    budgetPct: hasBudget ? Math.round((memory.rss / budget) * 100) : null,
    gcCriticalPct: GC_CRITICAL_PCT,
    heapMb: Math.round(heap.heapSize / MIB),
    extraMemoryMb: Math.round(heap.extraMemorySize / MIB),
    arrayBuffersMb: Math.round(memory.arrayBuffers / MIB),
    objectCount: heap.objectCount,
    topTypes: Object.entries(heap.objectTypeCounts)
      .toSorted((a, b) => b[1] - a[1])
      .slice(0, TOP_TYPES)
      .map(([type, count]) => `${type}=${count}`)
      .join(" "),
    registries,
  };
}

/**
 * Report a census every hour. `onPressure` gets the first census of
 * each climb past {@link RENDERER_MEMORY_WARN_PCT}. Bun only.
 */
export async function startRendererMemoryCensus(
  onCensus: (census: RendererMemoryCensus) => void,
  onPressure: (census: RendererMemoryCensus) => void,
): Promise<void> {
  if (typeof Bun === "undefined") {
    return;
  }
  const { heapStats } = await import("bun:jsc");
  let pressed = false;
  const report = (): void => {
    const census = rendererMemoryCensus(
      heapStats(),
      process.memoryUsage(),
      process.env[BUN_RAM_SIZE_ENV],
      process.uptime() * 1000,
      registrySizes(globalThis),
    );
    const high = (census.budgetPct ?? 0) >= RENDERER_MEMORY_WARN_PCT;
    if (high && !pressed) {
      onPressure(census);
    } else {
      onCensus(census);
    }
    pressed = high;
  };
  allowProcessExit(setInterval(report, CENSUS_INTERVAL_MS));
}
