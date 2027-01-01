/**
 * Warns when a page took more than five seconds in development, and says which
 * part took them: the answer, the modules or the page's own code. The tab
 * measures those (dev-slow-page-tab.ts); this half knows what kept the server
 * busy in the same seconds.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Plugin } from "vite";
import { z } from "zod";

import { SLOW_PAGE_EVENT, type SlowPage } from "./dev-slow-page-tab";

const TICK_MS = 100;
/** Shorter gaps are ordinary timer jitter. */
const BLOCKED_MS = 200;
const KEEP_MS = 5 * 60_000;

const slowPageSchema = z.object({
  path: z.string().max(300),
  startedAt: z.number(),
  readyMs: z.number(),
  answerMs: z.number(),
  modules: z.number(),
  runningMs: z.number(),
});

export interface ServerMeanwhile {
  /** The dev server's main process could not accept or answer anything. */
  blockedMs: number;
  /** A process of the dev server was ready to run and got no processor. */
  cpuWaitMs: number | null;
  browserModules: number;
  serverModules: number;
}

const seconds = (ms: number): string => `${(ms / 1000).toFixed(1)} s`;

export function describeSlowPage(
  page: SlowPage,
  server: ServerMeanwhile,
): string {
  const loadingMs = Math.max(0, page.readyMs - page.answerMs - page.runningMs);
  const parts = [
    { ms: page.answerMs, text: "until the server answered" },
    { ms: loadingMs, text: `loading ${String(page.modules)} modules` },
    { ms: page.runningMs, text: "running its code in the browser" },
  ]
    .toSorted((a, b) => b.ms - a.ms)
    .map(({ ms, text }) => `${seconds(ms)} ${text}`);
  const cpu =
    server.cpuWaitMs === null
      ? ""
      : `waited ${seconds(server.cpuWaitMs)} for a processor, `;
  return `[slow page] ${page.path} took ${seconds(page.readyMs)}: ${parts.join(", ")}. Meanwhile the dev server was blocked for ${seconds(server.blockedMs)}, ${cpu}compiled ${String(server.browserModules)} browser and ${String(server.serverModules)} server modules.`;
}

/** Milliseconds processes of this control group waited for a CPU so far. */
function readCpuWaitMs(): number | null {
  try {
    const group = readFileSync("/proc/self/cgroup", "utf8")
      .trim()
      .split("::")[1];
    const pressure = readFileSync(
      join("/sys/fs/cgroup", group ?? "", "cpu.pressure"),
      "utf8",
    );
    const total = /^some .*total=(\d+)/m.exec(pressure)?.[1];
    return total === undefined ? null : Number(total) / 1000;
  } catch {
    return null;
  }
}

export function devSlowPage(warn: (message: string) => void): Plugin {
  const blocks: { from: number; to: number }[] = [];
  const cpuWaits: { at: number; totalMs: number }[] = [];
  const compiled: { at: number; browser: boolean }[] = [];
  let timer: ReturnType<typeof setInterval> | undefined;

  const meanwhile = (from: number, to: number): ServerMeanwhile => {
    let blockedMs = 0;
    for (const block of blocks) {
      blockedMs += Math.max(
        0,
        Math.min(block.to, to) - Math.max(block.from, from),
      );
    }
    const before = cpuWaits.findLast(({ at }) => at <= from) ?? cpuWaits.at(0);
    const after = cpuWaits.find(({ at }) => at >= to) ?? cpuWaits.at(-1);
    const inside = compiled.filter(({ at }) => at >= from && at <= to);
    const browserModules = inside.filter(({ browser }) => browser).length;
    return {
      blockedMs,
      cpuWaitMs: before && after ? after.totalMs - before.totalMs : null,
      browserModules,
      serverModules: inside.length - browserModules,
    };
  };

  return {
    name: "vibe-dev-slow-page",
    apply: "serve",
    enforce: "pre",
    configureServer(server): void {
      const serverStartedAt = Date.now();
      let lastTick = serverStartedAt;
      let lastSample = 0;
      timer = setInterval(() => {
        const now = Date.now();
        if (now - lastTick - TICK_MS > BLOCKED_MS) {
          blocks.push({ from: lastTick + TICK_MS, to: now });
        }
        lastTick = now;
        if (now - lastSample < 1000) {
          return;
        }
        lastSample = now;
        const totalMs = readCpuWaitMs();
        if (totalMs !== null) {
          cpuWaits.push({ at: now, totalMs });
        }
        const old = now - KEEP_MS;
        blocks.splice(0, blocks.filter(({ to }) => to < old).length);
        cpuWaits.splice(0, cpuWaits.filter(({ at }) => at < old).length);
        compiled.splice(0, compiled.filter(({ at }) => at < old).length);
      }, TICK_MS);
      server.environments.client.hot.on(SLOW_PAGE_EVENT, (payload) => {
        const page = slowPageSchema.safeParse(payload);
        // A tab that was already waiting for the next start is no slow page.
        if (page.success && page.data.startedAt > serverStartedAt) {
          const { startedAt, readyMs } = page.data;
          warn(
            describeSlowPage(
              page.data,
              meanwhile(startedAt, startedAt + readyMs),
            ),
          );
        }
      });
    },
    transform(): void {
      compiled.push({
        at: Date.now(),
        browser: this.environment.name === "client",
      });
    },
    buildEnd(): void {
      clearInterval(timer);
    },
  };
}
