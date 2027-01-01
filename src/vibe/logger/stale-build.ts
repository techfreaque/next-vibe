/**
 * A tab that stays on an old build after deploys switches to the new one
 * without asking.
 *
 * Prod 76VcMk1v9iafeBT3 / NwpQX1Po2GK8pIz4 (12-19): one Mac tab sat on
 * /create/speech on r1218i through about eight deploys, slept and woke, and
 * kept reporting WebSocket outages that the newer builds had already fixed.
 *
 * Every API response (x-vibe-server-build) and every WebSocket subscribe
 * acknowledgement (serverBuild) names the server's revision. When it differs
 * from the page's build for STALE_CONFIRM_MS without the page seeing its own
 * build again (a rolling deploy answers from both revisions for a while), the
 * tab switches at the first of these moments:
 *  - the user opens another page: it loads in full (switchOnPageChange);
 *  - the tab is hidden, or visible and idle for IDLE_MS: it reloads.
 * Never while something runs or would be lost (page-busy.ts, getReloadLosses),
 * and once per server revision, kept in sessionStorage, so it cannot loop.
 * Until then the old page keeps working. When it cannot: update-notice.ts.
 */

import {
  addDocumentListener,
  addWindowListener,
  getMediaActivity,
  getReloadLosses,
  getVisibilityState,
  isTextEntryFocused,
  startMediaObservation,
} from "next-vibe/ui/lib/dom";
import {
  assignUrl,
  getCurrentUrl,
  reloadPage,
  replaceUrl,
} from "next-vibe/ui/lib/location";
import { isOnline } from "next-vibe/ui/lib/media";
import {
  getSessionItem,
  setSessionItem,
  survivesReload,
} from "next-vibe/ui/lib/storage";

import { currentBuildId, isChunkReloadPending } from "./chunk-reload";
import {
  OperationalOutcome,
  type OperationalOutcomeName,
} from "./operational-outcomes";
import { busyDimension, OUTCOME_DIMENSION_KEY } from "./outcome-dimension";
import { readPageBuildId } from "./page-build-header";
import { isPageBusy, registerPageBusyProbe, reloadKeeps } from "./page-busy";
import type { EndpointLogger } from "./types";

/** How long the server must stay on another revision before acting. */
export const STALE_CONFIRM_MS = 5 * 60_000;
/** No pointer, key or scroll input for this long counts as idle. */
export const IDLE_MS = 60_000;
const CHECK_INTERVAL_MS = 15_000;
/** The revisions this tab already switched for, newest last. */
const TRIED_KEY = "vibe-stale-build-reload";
const MAX_TRIED = 20;

interface StaleState {
  serverBuild: string;
  since: number;
  logger: EndpointLogger;
}

let stale: StaleState | null = null;
let lastActivityAt = Date.now();
let checkTimer: ReturnType<typeof setInterval> | null = null;
let listening = false;
let mediaProbes = false;

/**
 * Starts watching media players and microphones for page-busy.ts. Called at
 * client boot (installGlobalErrorListeners), so a player started before any
 * server answer is seen too; idempotent.
 */
export function installPageMediaObservers(): void {
  if (mediaProbes || typeof document === "undefined") {
    return;
  }
  mediaProbes = true;
  startMediaObservation();
  registerPageBusyProbe("media-playing", () => getMediaActivity().playing);
  registerPageBusyProbe("recording", () => getMediaActivity().recording);
}

function noteActivity(): void {
  lastActivityAt = Date.now();
}

function listen(): void {
  if (listening || typeof document === "undefined") {
    return;
  }
  listening = true;
  const options = { capture: true, passive: true };
  addWindowListener("pointerdown", noteActivity, options);
  addWindowListener("keydown", noteActivity, options);
  addWindowListener("wheel", noteActivity, options);
  addWindowListener("touchstart", noteActivity, options);
  // Whoever comes back to the tab is using it.
  addDocumentListener("visibilitychange", noteActivity);
}

function stopChecks(): void {
  if (checkTimer !== null) {
    clearInterval(checkTimer);
    checkTimer = null;
  }
}

/** The revision a server answered with. */
export function noteServerBuild(
  serverBuildId: string | null | undefined,
  logger: EndpointLogger,
): void {
  installPageMediaObservers();
  const serverBuild = readPageBuildId(serverBuildId ?? null);
  const pageBuild = readPageBuildId(currentBuildId());
  if (serverBuild === null || pageBuild === null) {
    return;
  }
  if (serverBuild === pageBuild) {
    // Our own revision still serves (rolling deploy): not stale yet.
    stale = null;
    stopChecks();
    return;
  }
  listen();
  if (stale?.serverBuild !== serverBuild) {
    stale = { serverBuild, since: stale?.since ?? Date.now(), logger };
  }
  checkTimer ??= setInterval(
    () => evaluateStaleBuild(Date.now()),
    CHECK_INTERVAL_MS,
  );
}

/** Whether the server answered last from another revision than this page. */
export function isServedByOtherBuild(): boolean {
  return stale !== null;
}

function triedBuilds(logger: EndpointLogger): string[] {
  return getSessionItem(TRIED_KEY, logger)?.split(",") ?? [];
}

/** The stale state when this tab may switch now, as far as the build goes. */
function readyToSwitch(now: number): StaleState | null {
  return stale !== null &&
    now - stale.since >= STALE_CONFIRM_MS &&
    isOnline() &&
    !isChunkReloadPending() &&
    !isPageBusy() &&
    !triedBuilds(stale.logger).includes(stale.serverBuild)
    ? stale
    : null;
}

/** False when the note would not outlive this page: then it could loop. */
function noteSwitch(
  { serverBuild, since, logger }: StaleState,
  now: number,
  outcome: OperationalOutcomeName,
): boolean {
  if (!survivesReload(TRIED_KEY, logger)) {
    return false;
  }
  const tried = [...triedBuilds(logger), serverBuild].slice(-MAX_TRIED);
  setSessionItem(TRIED_KEY, tried.join(","), logger);
  if (!triedBuilds(logger).includes(serverBuild)) {
    return false;
  }
  logger.info(outcome, {
    pageBuildId: currentBuildId(),
    serverBuildId: serverBuild,
    staleForMs: now - since,
    idleForMs: now - lastActivityAt,
    visibility: getVisibilityState(),
    ...(outcome === OperationalOutcome.STALE_TAB_RELOADED && {
      [OUTCOME_DIMENSION_KEY]: busyDimension([]),
    }),
  });
  stopChecks();
  return true;
}

export function evaluateStaleBuild(now: number): void {
  const state = readyToSwitch(now);
  if (state === null) {
    return;
  }
  if (
    getVisibilityState() === "visible" &&
    (now - lastActivityAt < IDLE_MS || isTextEntryFocused())
  ) {
    return;
  }
  const losses = getReloadLosses(reloadKeeps);
  if (
    losses === null ||
    losses.typedText ||
    losses.openDialog ||
    losses.scrolledPanel
  ) {
    return;
  }
  if (noteSwitch(state, now, OperationalOutcome.STALE_TAB_RELOADED)) {
    reloadPage();
  }
}

/**
 * The user opens `url`. On a stale tab this loads it in full and returns true:
 * the caller skips its change inside the app. What the page being left shows
 * goes away in both cases, so only running work and unsaved drafts count.
 */
export function switchOnPageChange(
  url: string,
  history: "push" | "replace" = "push",
): boolean {
  const now = Date.now();
  const state = readyToSwitch(now);
  if (state === null) {
    return false;
  }
  const current = new URL(getCurrentUrl());
  const target = new URL(url, current);
  if (
    target.origin !== current.origin ||
    // A tab, a filter or an anchor of the same page is no page change.
    target.pathname === current.pathname ||
    !noteSwitch(state, now, OperationalOutcome.STALE_TAB_PAGE_CHANGED)
  ) {
    return false;
  }
  if (history === "replace") {
    replaceUrl(target.href);
  } else {
    assignUrl(target.href);
  }
  return true;
}

export function resetStaleBuildForTests(): void {
  stale = null;
  lastActivityAt = Date.now();
  mediaProbes = false;
  stopChecks();
}
