/**
 * A tab that stays on an old build after deploys reloads itself.
 *
 * Prod 76VcMk1v9iafeBT3 / NwpQX1Po2GK8pIz4 (12-19): one Mac tab sat on
 * /create/speech on r1218i through about eight deploys, slept and woke, and
 * kept reporting WebSocket outages that the newer builds had already fixed.
 * Nothing reloaded it: the build-skew check in callApi only acted on a
 * response that failed validation, and chunk recovery only on a missing chunk.
 *
 * Every API response (x-vibe-server-build) and every WebSocket subscribe
 * acknowledgement (serverBuild) names the server's revision. When it differs
 * from the page's build for STALE_CONFIRM_MS without the page seeing its own
 * build again (a rolling deploy answers from both revisions for a while):
 *  - visible, online, idle for IDLE_MS, no typed text and nothing the user
 *    is watching or listening to (page-busy.ts: request, AI reply, audio or
 *    video, recording or call): reload once per server revision (guarded in
 *    sessionStorage, so it never loops);
 *  - otherwise, or when that reload already ran and the page is still old:
 *    show the update prompt once per server revision; the reload still runs
 *    later if the user leaves the tab idle with nothing typed.
 */

import {
  addDocumentListener,
  addWindowListener,
  getMediaActivity,
  getVisibilityState,
  hasUnsavedTextInput,
  startMediaObservation,
} from "next-vibe/ui/lib/dom";
import { reloadPage } from "next-vibe/ui/lib/location";
import { isOnline } from "next-vibe/ui/lib/media";
import { getSessionItem, setSessionItem } from "next-vibe/ui/lib/storage";

import { currentBuildId } from "./chunk-reload";
import { OperationalOutcome } from "./operational-outcomes";
import { busyDimension, OUTCOME_DIMENSION_KEY } from "./outcome-dimension";
import { readPageBuildId } from "./page-build-header";
import { pageBusyReasons, registerPageBusyProbe } from "./page-busy";
import type { EndpointLogger } from "./types";

/** How long the server must stay on another revision before acting. */
export const STALE_CONFIRM_MS = 5 * 60_000;
/** No pointer, key or scroll input for this long counts as idle. */
export const IDLE_MS = 60_000;
const CHECK_INTERVAL_MS = 15_000;
const RELOAD_KEY = "vibe-stale-build-reload";

interface StaleState {
  serverBuild: string;
  since: number;
  logger: EndpointLogger;
  prompted: boolean;
}

let stale: StaleState | null = null;
let prompt: (() => void) | null = null;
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
  addDocumentListener("visibilitychange", () => {
    if (getVisibilityState() === "visible") {
      evaluateStaleBuild(Date.now());
    }
  });
}

function stopChecks(): void {
  if (checkTimer !== null) {
    clearInterval(checkTimer);
    checkTimer = null;
  }
}

/**
 * The revision a server answered with. `showPrompt` tells the user to reload
 * (the latest one given is kept for observations that carry none).
 */
export function noteServerBuild(
  serverBuildId: string | null | undefined,
  logger: EndpointLogger,
  showPrompt?: () => void,
): void {
  if (showPrompt) {
    prompt = showPrompt;
  }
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
    stale = {
      serverBuild,
      since: stale?.since ?? Date.now(),
      logger,
      prompted: false,
    };
  }
  checkTimer ??= setInterval(
    () => evaluateStaleBuild(Date.now()),
    CHECK_INTERVAL_MS,
  );
}

export type StaleBuildAction = "none" | "reload" | "prompt";

/** What a stale tab does now; exported for tests. */
export function staleBuildAction(input: {
  staleForMs: number;
  idleForMs: number;
  visible: boolean;
  online: boolean;
  unsavedText: boolean | null;
  /** Something the user watches or listens to is active (page-busy.ts). */
  busy: boolean;
  reloadAlreadyTried: boolean;
  prompted: boolean;
}): StaleBuildAction {
  if (input.staleForMs < STALE_CONFIRM_MS || !input.visible) {
    return "none";
  }
  if (
    input.online &&
    input.idleForMs >= IDLE_MS &&
    input.unsavedText === false &&
    !input.busy &&
    !input.reloadAlreadyTried
  ) {
    return "reload";
  }
  return input.prompted ? "none" : "prompt";
}

export function evaluateStaleBuild(now: number): void {
  const state = stale;
  if (state === null) {
    return;
  }
  const reloadAlreadyTried =
    getSessionItem(RELOAD_KEY, state.logger) === state.serverBuild;
  const busyReasons = pageBusyReasons();
  const action = staleBuildAction({
    staleForMs: now - state.since,
    idleForMs: now - lastActivityAt,
    visible: getVisibilityState() === "visible",
    online: isOnline(),
    unsavedText: hasUnsavedTextInput(),
    busy: busyReasons.length > 0,
    reloadAlreadyTried,
    prompted: state.prompted,
  });
  const evidence = {
    pageBuildId: currentBuildId(),
    serverBuildId: state.serverBuild,
    staleForMs: now - state.since,
    idleForMs: now - lastActivityAt,
    reloadAlreadyTried,
    busyReasons,
    // Counted per busy-reason combination on prod (outcome-dimension.ts).
    [OUTCOME_DIMENSION_KEY]: busyDimension(busyReasons),
  };
  if (action === "reload") {
    setSessionItem(RELOAD_KEY, state.serverBuild, state.logger);
    // Without a working guard a reload could repeat: ask instead.
    if (getSessionItem(RELOAD_KEY, state.logger) === state.serverBuild) {
      state.logger.info(OperationalOutcome.STALE_TAB_RELOADED, evidence);
      stopChecks();
      reloadPage();
      return;
    }
  }
  if (action !== "none" && !state.prompted && prompt !== null) {
    state.prompted = true;
    state.logger.info(OperationalOutcome.STALE_TAB_UPDATE_PROMPTED, evidence);
    prompt();
  }
}

export function resetStaleBuildForTests(): void {
  stale = null;
  prompt = null;
  lastActivityAt = Date.now();
  mediaProbes = false;
  stopChecks();
}
