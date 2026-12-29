/**
 * One tap on the speaker is enough, also when the sound is ready long after
 * it. Firefox runs with its strictest rule: a tap counts for five seconds, and
 * then play() is refused, also on a player that the tap has started.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Locator } from "playwright";
import { describe, expect } from "vitest";

import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import { STORAGE_KEYS } from "../../chat/constants";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";

const SPEECH_API = /\/api\/[^/]+\/vibe\/agent\/text-to-speech$/;
const TAP_COUNTS_MS = 5_000;
const CLIP_SECONDS = 4;
const SAMPLE_RATE = 8_000;

/** A quiet tone as an 8 bit mono WAV. */
function tone(): string {
  const samples = CLIP_SECONDS * SAMPLE_RATE;
  const wav = Buffer.alloc(44 + samples);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + samples, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(SAMPLE_RATE, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(samples, 40);
  for (let i = 0; i < samples; i++) {
    wav[44 + i] =
      128 + Math.round(20 * Math.sin((i * 2 * Math.PI * 440) / SAMPLE_RATE));
  }
  return `data:audio/wav;base64,${wav.toString("base64")}`;
}

/** A chat with one answer, and what the page did to make sound. */
async function openAnswer(
  { context, page, gotoReady, loginAs, cleanup }: E2EFixtures,
  speechMs: number,
): Promise<{
  speaker: Locator;
  stop: Locator;
  requests: () => number;
  events: () => Promise<string[]>;
}> {
  const { user, remove } = await createE2ECreditUser("one-tap", 50);
  cleanup(remove);
  await loginAs(user);
  const threadId = crypto.randomUUID();
  const questionId = crypto.randomUUID();
  await db.insert(chatThreads).values({
    id: threadId,
    userId: user.id,
    title: "One tap",
    rootFolderId: DefaultFolderId.PRIVATE,
  });
  const row = { threadId, authorId: user.id };
  await db.insert(chatMessages).values([
    {
      ...row,
      id: questionId,
      role: ChatMessageRole.USER,
      content: "Say hello",
    },
    {
      ...row,
      parentId: questionId,
      role: ChatMessageRole.ASSISTANT,
      content: "Hello there.",
      createdAt: new Date(Date.now() + 1_000),
    },
  ]);
  await context.addInitScript((key: string) => {
    /* oxlint-disable restricted/no-browser-globals -- runs inside the browser page, not app code */
    localStorage.setItem(key, "true");
    const seen: string[] = [];
    const note = (event: string): void => {
      seen.push(event);
      document.documentElement.dataset["sound"] = seen.join(",");
    };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function notedPlay() {
      const speech = this.src.length > 1_000;
      const playing = play.call(this);
      if (speech) {
        playing.then(
          () => note("player"),
          (error: Error) => note(error.name),
        );
      }
      return playing;
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function notedStart(...when) {
      note(`stream-${this.context.state}`);
      this.addEventListener("ended", () => note("stream-ended"));
      start.apply(this, when);
    };
    /* oxlint-enable restricted/no-browser-globals */
  }, STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN);
  let requests = 0;
  const audioUrl = tone();
  await page.route(SPEECH_API, async (route) => {
    requests++;
    await new Promise((resolve) => {
      setTimeout(resolve, speechMs);
    });
    await route.fulfill({ json: { success: true, data: { audioUrl } } });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  const button = (icon: string): Locator =>
    page.locator(`button:has(svg.lucide-${icon}):visible`).last();
  const speaker = button("volume-2");
  await gotoReady(`/threads/${DefaultFolderId.PRIVATE}/${threadId}`, () =>
    speaker.waitFor({ timeout: 90_000 }),
  );
  await page
    .locator('[data-hydrated] textarea[name="prompt"]')
    .waitFor({ timeout: 90_000 });
  return {
    speaker,
    stop: button("square"),
    requests: () => requests,
    events: async () =>
      (await page.locator("html").getAttribute("data-sound"))?.split(",") ?? [],
  };
}

/** Playwright's own waits count as a tap in Firefox: leave the page alone. */
function pause(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

describe("E2E: one tap on the speaker", () => {
  const e2e = useE2E("vibe/agent/text-to-speech-one-tap", {
    firefoxPrefs: {
      "media.autoplay.default": 1,
      "media.autoplay.blocking_policy": 1,
      "media.autoplay.block-webaudio": true,
    },
  });

  e2e.it(
    "plays a sound that is ready after the tap stopped counting",
    async (fixtures) => {
      const speechMs = TAP_COUNTS_MS + 2_000;
      const { speaker, requests, events } = await openAnswer(
        fixtures,
        speechMs,
      );
      await speaker.click();
      await pause(speechMs + CLIP_SECONDS * 1_000 + 3_000);

      expect(await events()).toEqual([
        "NotAllowedError",
        "stream-running",
        "stream-ended",
      ]);
      expect(requests()).toBe(1);
      await speaker.waitFor({ timeout: 5_000 });
    },
    200_000,
  );

  e2e.it(
    "plays again after Stop without a second request",
    async (fixtures) => {
      const { speaker, stop, requests, events } = await openAnswer(fixtures, 0);
      await speaker.click();
      await stop.click();
      await speaker.click();
      await stop.waitFor({ timeout: 5_000 });
      // The end of the sound brings the speaker back, once.
      await speaker.waitFor({ timeout: CLIP_SECONDS * 1_000 + 5_000 });

      expect(await events()).toEqual(["player", "player"]);
      expect(requests()).toBe(1);
    },
    200_000,
  );
});
