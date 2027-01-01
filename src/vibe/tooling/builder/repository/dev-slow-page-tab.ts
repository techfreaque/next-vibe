/**
 * Browser half of the slow page warning, loaded by the dev client entry before
 * the app. The tab measures, because a page that answers in 0.3 s can still
 * need seconds to load and run its modules. dev-slow-page.ts adds what the
 * server did meanwhile and writes the log line.
 */

import { getCurrentPathname } from "next-vibe/ui/lib/location";

import { HMR_TIMESTAMP_QUERY } from "./dev-transform-recovery";

export const SLOW_PAGE_EVENT = "vibe:slow-page";
export const SLOW_PAGE_MS = 5000;
/** A module asked for later than this belongs to something the person clicked. */
const SAME_LOAD_MS = 1000;
/** A module request shows up only when it ends, so a stuck one needs patience. */
const SETTLED_MS = 15_000;

export interface SlowPage {
  path: string;
  /** Wall clock of the navigation. */
  startedAt: number;
  /** Until the last module of the page had arrived and run. */
  readyMs: number;
  /** Until the first byte of the document. */
  answerMs: number;
  modules: number;
  /** Time the page's own code kept the tab busy. */
  runningMs: number;
}

declare module "vite/types/customEvent.d.ts" {
  interface CustomEventMap {
    [SLOW_PAGE_EVENT]: SlowPage;
  }
}

export interface PageActivity {
  kind: "module" | "task";
  name: string;
  startTime: number;
  duration: number;
}

export interface PageLoad {
  /** Returns whether the activity still belongs to the page load. */
  add: (activity: PageActivity) => boolean;
  result: () => Pick<SlowPage, "readyMs" | "modules" | "runningMs">;
}

export function createPageLoad(answerMs: number): PageLoad {
  let readyMs = answerMs;
  let modules = 0;
  let runningMs = 0;
  return {
    add({ kind, name, startTime, duration }): boolean {
      if (
        startTime > readyMs + SAME_LOAD_MS ||
        (kind === "module" && HMR_TIMESTAMP_QUERY.test(name))
      ) {
        return false;
      }
      readyMs = Math.max(readyMs, startTime + duration);
      if (kind === "module") {
        modules++;
      } else {
        runningMs += duration;
      }
      return true;
    },
    result: () => ({
      readyMs: Math.round(readyMs),
      modules,
      runningMs: Math.round(runningMs),
    }),
  };
}

type HotChannel = NonNullable<ImportMeta["hot"]>;

/** bun-types leaves out the sending half of Vite's channel. */
function canSend(channel: HotChannel): channel is HotChannel & {
  send: (event: string, page: SlowPage) => void;
} {
  return "send" in channel && typeof channel.send === "function";
}

const hot = import.meta.hot;
if (
  typeof window !== "undefined" &&
  typeof PerformanceObserver !== "undefined" &&
  hot &&
  canSend(hot)
) {
  const [navigation] = performance.getEntriesByType("navigation");
  const answerMs =
    navigation instanceof PerformanceNavigationTiming
      ? navigation.responseStart
      : 0;
  const path = getCurrentPathname();
  const load = createPageLoad(answerMs);
  const observer = new PerformanceObserver((list) => {
    let counted = false;
    for (const entry of list.getEntries()) {
      const isModule =
        entry instanceof PerformanceResourceTiming &&
        (entry.initiatorType === "script" || entry.initiatorType === "other");
      if (isModule || entry.entryType === "longtask") {
        counted =
          load.add({
            kind: isModule ? "module" : "task",
            name: entry.name,
            startTime: entry.startTime,
            duration: entry.duration,
          }) || counted;
      }
    }
    if (counted) {
      clearTimeout(settled);
      settled = setTimeout(report, SETTLED_MS);
    }
  });
  const report = (): void => {
    observer.disconnect();
    const result = load.result();
    if (result.readyMs > SLOW_PAGE_MS) {
      hot.send(SLOW_PAGE_EVENT, {
        path,
        startedAt: Math.round(performance.timeOrigin),
        answerMs: Math.round(answerMs),
        ...result,
      } satisfies SlowPage);
    }
  };
  let settled = setTimeout(report, SETTLED_MS);
  observer.observe({ type: "resource", buffered: true });
  observer.observe({ type: "longtask", buffered: true });
}
