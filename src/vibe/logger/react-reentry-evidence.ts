/**
 * React error #327 ("Should not already be working") means React's scheduler
 * task started while a render or commit was still on the stack: something
 * spun the event loop inside it (a modal dialog, print, a synchronous request,
 * a browser sheet taking focus). Prod 0EVDWWtoon_G3Zkc 12-19: Firefox Android
 * on /story, the scheduler's MessageChannel task threw it with only our
 * frames and no other error from the tab. The report records which page
 * events happened just before, so the next one names the trigger. Prod
 * zE4109GnlD-UIBk- 12-25, the same browser: no dialog, focus change or resize
 * within 23 s. Firefox also runs other tasks when it interrupts a page that
 * has been busy for long, so the report says how long our timer has not run.
 */

import {
  addDocumentListener,
  addWindowListener,
  getDocumentHasFocus,
} from "next-vibe/ui/lib/dom";

import { pageLifecycle } from "./page-lifecycle";

type ReentryEvent =
  | "blur"
  | "focus"
  | "visibilitychange"
  | "beforeprint"
  | "afterprint"
  | "pageshow"
  | "resize";

const lastEventAt = new Map<ReentryEvent, number>();
let installed = false;

/** Start recording the page events that can nest the event loop. */
export function installReactReentryEvidence(): void {
  if (installed || typeof window === "undefined") {
    return;
  }
  installed = true;
  const windowEvents = [
    "blur",
    "focus",
    "beforeprint",
    "afterprint",
    "pageshow",
    "resize",
  ] as const;
  for (const name of windowEvents) {
    addWindowListener(
      name,
      () => {
        lastEventAt.set(name, performance.now());
      },
      { capture: true, passive: true },
    );
  }
  addDocumentListener("visibilitychange", () => {
    lastEventAt.set("visibilitychange", performance.now());
  });
}

export function isReactReentryError(message: string): boolean {
  return message.startsWith("Minified React error #327;");
}

/** Milliseconds since each recorded event, newest first, capped at 10 min. */
export function reactReentryEvidence(
  now: number,
  events: ReadonlyMap<ReentryEvent, number>,
  documentHasFocus: boolean | null,
): {
  documentHasFocus: boolean | null;
  msSincePageEvents: Record<string, number>;
} {
  const msSincePageEvents: Record<string, number> = {};
  const recent = [...events.entries()]
    .map(([name, at]): [string, number] => [name, Math.round(now - at)])
    .filter(([, ms]) => ms >= 0 && ms <= 600_000)
    .toSorted((a, b) => a[1] - b[1]);
  for (const [name, ms] of recent) {
    msSincePageEvents[name] = ms;
  }
  return { documentHasFocus, msSincePageEvents };
}

/** Metadata to spread into an error report: only for React error #327. */
export function reactReentryMetadata(message: string): {
  reactReentry?: ReturnType<typeof reactReentryEvidence> & {
    msSinceTimerRan: number | null;
  };
} {
  if (!isReactReentryError(message) || typeof performance === "undefined") {
    return {};
  }
  return {
    reactReentry: {
      ...reactReentryEvidence(
        performance.now(),
        lastEventAt,
        getDocumentHasFocus(),
      ),
      msSinceTimerRan: pageLifecycle().msSinceTimerRan(),
    },
  };
}
