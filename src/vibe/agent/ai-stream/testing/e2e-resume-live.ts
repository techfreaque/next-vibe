// Testing infrastructure - messages are for test debugging, not end users

/**
 * Chat resume while the agent run is STILL going (prod reports 2026-12-05 to
 * 2026-12-07, Android Chrome tab and installed PWA, "hangs in about half the
 * cases, only a reload helps").
 *
 * The reporter's turns run for minutes: steps of streamed text, tool calls,
 * new steps. They come back to the tab mid-run on a cellular link (their
 * client logs: cellular, 200 ms RTT, 1.45 Mbps down) in a thread of 200+
 * messages, so the catch-up read of the thread takes seconds. Events keep
 * arriving live while that read is in flight; the read's older snapshot used
 * to replace the cache when it landed and wipe them, so a step created
 * meanwhile never showed (its deltas and its final content had nothing to
 * attach to) and a run that ended meanwhile kept its stop button forever.
 *
 * Emulated over CDP on a phone profile: Page.setWebLifecycleState
 * frozen/active, document hidden/visible, the reporter's measured network
 * (Network.emulateNetworkConditions), thread switches through the sidebar.
 * The run is driven from the test process (e2e-live-run.ts): no model call.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import type { CDPSession, Page } from "playwright";
import { expect } from "vitest";

import { DEFAULT_REPLAY_LIMITS } from "../../../realtime/server/replay-buffer";
import { STORAGE_KEYS } from "../../chat/constants";
import { scopedTranslation as threadsScopedTranslation } from "../../chat/threads/widget/i18n";
import { scopedTranslation } from "../stream/i18n";
import { until } from "./e2e-chat";
import { createE2ECreditUser } from "./e2e-credit-user";
import { createIdleThread, type LiveRun, startLiveRun } from "./e2e-live-run";
import { emulatePhone, setVisibility } from "./e2e-resume";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: tThreads } = threadsScopedTranslation.scopedT(defaultLocale);

const PROMPT = "Plan the shoot step by step, then give me the final prompt.";
/** The reporter's link from their client logs (2026-12-07 08:32 CET). */
const CELLULAR = {
  offline: false,
  latency: 200,
  downloadThroughput: Math.round((1.45 * 1024 * 1024) / 8),
  uploadThroughput: Math.round((0.75 * 1024 * 1024) / 8),
  connectionType: "cellular4g" as const,
};
/**
 * A power user's thread (the reporter's run 50 to 225 messages): many long
 * answers make the catch-up read heavy.
 */
const HISTORY = { pairs: 60, charsPerAnswer: 6_000 };
const LIVE_THREAD = "Live run";
const SIDE_THREAD = "Side thread";
/** The hub's per-channel replay cap (realtime/server/replay-buffer.ts). */
const REPLAY_BUFFER_EVENTS = DEFAULT_REPLAY_LIMITS.maxEvents;
/** Screenshot of the view after the return, per trip (outside the repo). */
const VIEW_SHOT_DIR = ".tmp/e2e";
/** How long the phone stays in the background. */
const AWAY_MS = 8_000;
/** How long after the catch-up read lands the view must be current. */
const SETTLE_MS = 4_000;
/** More events than the hub sends one by one: it asks for a read instead. */
const MISSED_WORDS = 900;
/** After a wake the missed text is back within this time. */
const WHOLE_WITHIN_MS = 12_000;
const MESSAGES_API =
  /\/api\/[^/]+\/vibe\/agent\/chat\/threads\/[^/]+\/messages(\?|$)/;

function words(prefix: string, count: number): string[] {
  const out: string[] = [];
  for (let i = 1; i <= count; i++) {
    out.push(`${prefix}${i}`);
  }
  return out;
}

async function openThread(
  { page, goto, context }: Pick<E2EFixtures, "page" | "goto" | "context">,
  threadId: string,
): Promise<void> {
  await context.addInitScript((key: string) => {
    // oxlint-disable-next-line restricted/no-browser-globals -- init script runs inside the browser page, not app code
    localStorage.setItem(key, "true");
  }, STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN);
  await goto(`/threads/private/${threadId}`);
  await page
    .getByText(PROMPT)
    .first()
    .waitFor({ state: "visible", timeout: 30_000 });
}

async function visible(page: Page, text: string): Promise<boolean> {
  return (
    (await page
      .getByText(text, { exact: false })
      .filter({ visible: true })
      .count()) > 0
  );
}

/**
 * Streaming dots on the run's sidebar row: a bouncing dot whose ancestors
 * reach the run's title before any element that also holds the other thread.
 */
async function sidebarRowStreaming(page: Page): Promise<boolean> {
  // The phone's sidebar closes after a thread is tapped: open it to look.
  await openSidebar(page);
  return page.evaluate(
    ({ live, side }: { live: string; side: string }) => {
      /* oxlint-disable restricted/no-browser-globals -- runs inside the Playwright page, not app code */
      for (const dot of document.querySelectorAll(".animate-bounce")) {
        for (
          let element = dot.parentElement;
          element;
          element = element.parentElement
        ) {
          const text = element.textContent ?? "";
          if (text.includes(side)) {
            break;
          }
          if (text.includes(live)) {
            return true;
          }
        }
      }
      return false;
      /* oxlint-enable restricted/no-browser-globals */
    },
    { live: LIVE_THREAD, side: SIDE_THREAD },
  );
}

async function stopButtonShown(page: Page): Promise<boolean> {
  return (
    (await page
      .getByTitle(t("actions.stopGeneration"), { exact: true })
      .count()) > 0
  );
}

/** Resolves once the next messages read of the page has fully arrived. */
function nextMessagesRead(page: Page): Promise<number> {
  const startedAt = Date.now();
  return page
    .waitForResponse(
      (response) =>
        response.request().method() === "GET" &&
        MESSAGES_API.test(new URL(response.url()).pathname),
      { timeout: 60_000 },
    )
    .then(async (response) => {
      await response.finished();
      return Date.now() - startedAt;
    });
}

/** Open the phone's sidebar unless the thread list is already on screen. */
async function openSidebar(page: Page): Promise<void> {
  const entry = page
    .getByText(SIDE_THREAD, { exact: true })
    .filter({ visible: true });
  if ((await entry.count()) === 0) {
    await page
      .getByTitle(tThreads("common.toggleSidebar"), { exact: true })
      .first()
      .click();
    await entry.first().waitFor({ state: "visible", timeout: 30_000 });
  }
}

/** Tap a thread in the sidebar, opening the phone's sidebar first. */
async function openThreadFromSidebar(page: Page, title: string): Promise<void> {
  await openSidebar(page);
  await page
    .getByText(title, { exact: true })
    .filter({ visible: true })
    .first()
    .click();
}

/** A socket frame for a failure report: the long channel name shortened. */
function briefFrame(frame: string): string {
  return frame
    .replace(
      /"channel":"(?:[^"\\]|\\.)*"/,
      frame.includes('"channel":"user/')
        ? '"channel":"user"'
        : '"channel":"path"',
    )
    .slice(0, 300);
}

interface ThreadSocketWatch {
  /** `subscribed` acks of the thread's message channels so far. */
  acks: () => number;
  /** Acks that reported part of the replay lost (`complete: false`). */
  incompleteAcks: () => number;
  /** Subscribe frames sent and acks received for them, for failure reports. */
  frames: () => string[];
}

/**
 * Watches the page's app socket (/ws) for this thread's message channels:
 * counts `subscribed` acks (the run only starts once the view listens) and
 * keeps the subscribe/ack frames to explain a failure.
 */
function watchThreadSocket(page: Page, threadId: string): ThreadSocketWatch {
  let acks = 0;
  let incompleteAcks = 0;
  const frames: string[] = [];
  const startedAt = Date.now();
  const ofThread = (frame: string): boolean =>
    frame.includes("-messages-GET-") && frame.includes(threadId);
  page.on("websocket", (socket) => {
    if (!new URL(socket.url()).pathname.startsWith("/ws")) {
      return;
    }
    socket.on("framesent", ({ payload }) => {
      const frame = String(payload);
      if (
        (frame.startsWith('{"type":"subscribe"') ||
          frame.startsWith('{"type":"unsubscribe"')) &&
        ofThread(frame)
      ) {
        frames.push(`+${Date.now() - startedAt}ms sent ${briefFrame(frame)}`);
      }
    });
    socket.on("framereceived", ({ payload }) => {
      const frame = String(payload);
      if (frame.startsWith('{"type":"subscribed"') && ofThread(frame)) {
        acks++;
        if (frame.includes('"complete":false')) {
          incompleteAcks++;
        }
        frames.push(`+${Date.now() - startedAt}ms got ${briefFrame(frame)}`);
      }
    });
  });
  return {
    acks: () => acks,
    incompleteAcks: () => incompleteAcks,
    frames: () => [...frames],
  };
}

async function setupRun(
  fixtures: E2EFixtures,
  tag: string,
): Promise<{ run: LiveRun; cdp: CDPSession; socket: ThreadSocketWatch }> {
  const buyer = await createE2ECreditUser(tag, 10);
  fixtures.cleanup(buyer.remove);
  const run = await startLiveRun(buyer.user, PROMPT, HISTORY);
  await createIdleThread(buyer.user, SIDE_THREAD);
  await fixtures.loginAs(buyer.user);
  const cdp = await fixtures.context.newCDPSession(fixtures.page);
  await emulatePhone(cdp);
  const socket = watchThreadSocket(fixtures.page, run.threadId);
  await openThread(fixtures, run.threadId);
  await until("thread view subscribed", async () => socket.acks() > 0, 60_000);
  return { run, cdp, socket };
}

/**
 * The phone comes back while the run goes on: the run opens its final step
 * and ends while the catch-up read is still downloading.
 */
export async function returnMidRunOnCellular(
  fixtures: E2EFixtures,
): Promise<void> {
  const { page } = fixtures;
  const { run, cdp, socket } = await setupRun(fixtures, "chat-resume-live");

  const step1 = await run.startStep(run.userMessageId, "stepone");
  await run.stream(step1, words("alpha", 10), 80);
  await until("first step on screen", () => visible(page, "alpha10"));

  // App switch: hidden, then frozen. The run goes on.
  await setVisibility(page, true);
  const hiddenAt = Date.now();
  await cdp.send("Page.setWebLifecycleState", { state: "frozen" });
  await run.stream(step1, words("beta", 20), 80);
  await run.finishStep(step1);
  const step2 = await run.startStep(step1, "steptwo");
  await run.stream(step2, words("gamma", 20), 80);
  // A real app switch, longer than a glance at a notification.
  await page.waitForTimeout(Math.max(0, hiddenAt + AWAY_MS - Date.now()));

  // Back in front on the reporter's cellular link.
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", CELLULAR);
  const read = nextMessagesRead(page);
  await cdp.send("Page.setWebLifecycleState", { state: "active" });
  await setVisibility(page, false);
  await endRunDuringReadAndCheckView(
    page,
    cdp,
    socket,
    run,
    step2,
    read,
    "background",
  );
}

/**
 * The user switches to another thread mid-run and comes back after the run
 * outgrew the hub's replay buffer (4,000 events, a few minutes of a long
 * answer): the view resumes with a catch-up read on cellular, and the run
 * opens its final step and ends while that read downloads.
 */
export async function switchThreadMidRunOnCellular(
  fixtures: E2EFixtures,
): Promise<void> {
  const { page } = fixtures;
  const { run, cdp, socket } = await setupRun(fixtures, "chat-switch-live");

  const step1 = await run.startStep(run.userMessageId, "stepone");
  await run.stream(step1, words("alpha", 10), 80);
  await until("first step on screen", () => visible(page, "alpha10"));

  // Over to the other thread through the sidebar.
  await openThreadFromSidebar(page, SIDE_THREAD);
  await page
    .getByText(`${SIDE_THREAD} answer`)
    .first()
    .waitFor({ state: "visible", timeout: 30_000 });
  expect(await visible(page, PROMPT)).toBe(false);
  // The sidebar marks the live run as streaming (the check below can see it).
  await until("sidebar shows the run streaming", () =>
    sidebarRowStreaming(page),
  );

  // The run goes on far past what the hub can replay (twice its cap: under
  // load not every published delta lands in the buffer, and a replay the hub
  // can still serve whole needs no catch-up read).
  await run.stream(step1, words("beta", REPLAY_BUFFER_EVENTS * 2), 0);
  await run.finishStep(step1);
  const step2 = await run.startStep(step1, "steptwo");
  await run.stream(step2, words("gamma", 20), 80);

  // Back to the run, on the reporter's cellular link.
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", CELLULAR);
  const read = nextMessagesRead(page);
  const incompleteBefore = socket.incompleteAcks();
  await openThreadFromSidebar(page, LIVE_THREAD);
  await until(
    "the hub reports the replay incomplete on the return",
    async () => socket.incompleteAcks() > incompleteBefore,
  );
  await endRunDuringReadAndCheckView(
    page,
    cdp,
    socket,
    run,
    step2,
    read,
    "thread-switch",
  );
}

/** The run's words on screen, in the order the page shows them. */
async function shownWords(page: Page): Promise<string[]> {
  const text = await page.evaluate(
    // oxlint-disable-next-line restricted/no-browser-globals -- runs inside the Playwright page, not app code
    () => document.body.innerText,
  );
  return text.match(/\b(?:alpha|beta|gamma)\d+\b/g) ?? [];
}

/**
 * The phone sleeps in the middle of ONE long answer, longer than the hub can
 * replay, and wakes while the answer still streams. The text the page missed
 * must be there while the answer goes on, not only once it ends: every word,
 * in order, once.
 */
export async function sleepPastReplayMidAnswer(
  fixtures: E2EFixtures,
): Promise<void> {
  const { page, context } = fixtures;
  const { run, cdp } = await setupRun(fixtures, "chat-sleep-live");
  const alpha = words("alpha", 10);
  const beta = words("beta", MISSED_WORDS);
  const gamma = words("gamma", 200);

  const step = await run.startStep(run.userMessageId, "stepone");
  await run.stream(step, alpha, 80);
  await until("the answer is on screen", () => visible(page, "alpha10"));

  await setVisibility(page, true);
  await cdp.send("Page.setWebLifecycleState", { state: "frozen" });
  await context.setOffline(true);
  await run.stream(step, beta, 5);
  // Never a pause: the answer goes on while the phone wakes.
  const rest = run.stream(step, gamma, 80);
  await context.setOffline(false);
  await cdp.send("Page.setWebLifecycleState", { state: "active" });
  await setVisibility(page, false);
  const wokeAt = Date.now();

  const sent = [...alpha, ...beta, ...gamma];
  let wholeAfterMs: number | null = null;
  let shown: string[] = [];
  while (wholeAfterMs === null && Date.now() - wokeAt < WHOLE_WITHIN_MS) {
    shown = await shownWords(page);
    if (
      shown.length > alpha.length + beta.length &&
      shown.every((word, index) => word === sent[index])
    ) {
      wholeAfterMs = Date.now() - wokeAt;
    }
    await page.waitForTimeout(100);
  }
  const wrongAt = shown.findIndex((word, index) => word !== sent[index]);
  logger.info("[e2e] text after a sleep past the replay", {
    wholeAfterMs,
    shownWords: shown.length,
    firstWrong: wrongAt < 0 ? null : `${shown[wrongAt]} at ${wrongAt}`,
    stillStreaming: await stopButtonShown(page),
  });
  expect(
    wholeAfterMs,
    `whole text while the answer runs; first wrong word at ${wrongAt} of ${shown.length}`,
  ).not.toBeNull();
  expect(await stopButtonShown(page), "the answer still runs").toBe(true);

  await rest;
  await run.finishStep(step);
  await run.finish();
  await until("the whole answer is on screen", async () => {
    shown = await shownWords(page);
    return shown.length >= sent.length;
  });
  expect(shown).toEqual(sent);
  await until(
    "the stop button is gone",
    async () => !(await stopButtonShown(page)),
  );
}

async function endRunDuringReadAndCheckView(
  page: Page,
  cdp: CDPSession,
  socket: ThreadSocketWatch,
  run: LiveRun,
  step2: string,
  read: Promise<number>,
  trip: "background" | "thread-switch",
): Promise<void> {
  const returnedAt = Date.now();
  // While the catch-up read downloads, the run finishes its step, opens the
  // final one and ends.
  await run.stream(step2, words("delta", 5), 80);
  await run.finishStep(step2);
  const step3 = await run.startStep(step2, "finalstep");
  await run.stream(step3, words("omega", 5), 80);
  await run.finishStep(step3);
  await run.finish();
  const finishedAt = Date.now() - returnedAt;

  const readMs = await read.catch((error: Error) => {
    // Show what the view asked the hub for (subscribe cursor) and got back.
    logger.info("[e2e] no catch-up read after the return", {
      trip,
      frames: socket.frames(),
    });
    return Promise.reject(error);
  });
  logger.info("[e2e] catch-up read", {
    trip,
    readMs,
    runEndedAfterMs: finishedAt,
  });
  // The run really ended while the read was still in flight (else this
  // scenario tests nothing).
  expect(finishedAt).toBeLessThan(readMs);

  await page.waitForTimeout(SETTLE_MS);
  const view = {
    finalShown: await visible(page, "omega5"),
    stepTwoComplete: await visible(page, "delta5"),
    stopShown: await stopButtonShown(page),
    // The sidebar is only open on the thread-switch trip.
    sidebarStreaming:
      trip === "thread-switch" ? await sidebarRowStreaming(page) : false,
  };
  logger.info("[e2e] view after return", { trip, ...view });
  await page.screenshot({
    path: `${VIEW_SHOT_DIR}/chat-resume-live-${trip}.png`,
    fullPage: false,
  });
  if (
    !view.finalShown ||
    !view.stepTwoComplete ||
    view.stopShown ||
    view.sidebarStreaming
  ) {
    // The server has it all, only the view is stuck: a reload shows it.
    await page.reload();
    await page
      .getByText("omega5")
      .first()
      .waitFor({ state: "attached", timeout: 30_000 })
      .catch(() => undefined);
    logger.info("[e2e] after a manual reload", {
      trip,
      finalShown: await visible(page, "omega5"),
      stopShown: await stopButtonShown(page),
    });
  }
  expect(view.finalShown, "final step of the run is on screen").toBe(true);
  expect(view.stepTwoComplete, "second step shows its whole text").toBe(true);
  expect(view.stopShown, "stop button gone after the run ended").toBe(false);
  expect(
    view.sidebarStreaming,
    "sidebar row stops showing the run as streaming",
  ).toBe(false);
  await cdp.send("Network.emulateNetworkConditions", {
    ...CELLULAR,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  });
}
