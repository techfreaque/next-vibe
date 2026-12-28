/**
 * Firefox and Safari start a sound only shortly after a tap. When reading
 * aloud takes longer the sound is refused: the person has to learn that it is
 * ready, and the next tap plays it without a second request.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { createE2ECreditUser } from "../ai-stream/testing/e2e-credit-user";
import { STORAGE_KEYS } from "../chat/constants";
import { chatMessages, chatThreads } from "../chat/db";
import { ChatMessageRole } from "../chat/enum";

const SPEECH_API = /\/api\/[^/]+\/vibe\/agent\/text-to-speech$/;
/** Longer than a tap counts in any browser. */
const SPEECH_MS = 7_000;

describe("E2E: a sound that is ready too late", () => {
  const e2e = useE2E("vibe/agent/text-to-speech-late");

  e2e.it(
    "is announced and played by the next tap",
    async ({ context, page, gotoReady, loginAs, cleanup }) => {
      const { user, remove } = await createE2ECreditUser("late-sound", 50);
      cleanup(remove);
      await loginAs(user);
      const threadId = crypto.randomUUID();
      const questionId = crypto.randomUUID();
      await db.insert(chatThreads).values({
        id: threadId,
        userId: user.id,
        title: "Late sound",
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
        // Not navigator.userActivation: Playwright renews it with every wait.
        let tappedAt = 0;
        document.addEventListener(
          "pointerdown",
          () => {
            tappedAt = Date.now();
          },
          true,
        );
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function strictPlay() {
          if (Date.now() - tappedAt > 5_000) {
            return Promise.reject(
              new DOMException(
                "The play method is not allowed by the user agent or the platform in the current context.",
                "NotAllowedError",
              ),
            );
          }
          // The tap itself starts a silent clip on this player.
          document.body.dataset["played"] = String(this.src.length);
          return play.call(this);
        };
        /* oxlint-enable restricted/no-browser-globals */
      }, STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN);
      const clip = Buffer.from(
        await Bun.file(
          "src/generated/ai-fixtures/media/test-voice.wav",
        ).arrayBuffer(),
      ).toString("base64");
      let spoken = 0;
      await page.route(SPEECH_API, async (route) => {
        spoken++;
        await new Promise((resolve) => {
          setTimeout(resolve, SPEECH_MS);
        });
        await route.fulfill({
          json: {
            success: true,
            data: { audioUrl: `data:audio/wav;base64,${clip}` },
          },
        });
      });

      await page.setViewportSize({ width: 390, height: 844 });
      const speaker = page
        .locator("button:has(svg.lucide-volume-2):visible")
        .last();
      await gotoReady(`/threads/${DefaultFolderId.PRIVATE}/${threadId}`, () =>
        speaker.waitFor({ timeout: 90_000 }),
      );
      await page
        .locator('[data-hydrated] textarea[name="prompt"]')
        .waitFor({ timeout: 90_000 });
      const asked = page.waitForRequest(SPEECH_API, { timeout: 10_000 });
      await speaker.click();
      await asked;
      await page
        .getByText("The sound is ready")
        .first()
        .waitFor({ timeout: 30_000 });
      const played = async (): Promise<number> =>
        Number(await page.locator("body").getAttribute("data-played"));
      expect(await played()).toBeLessThan(clip.length);

      await speaker.click();
      await page.waitForFunction(
        // oxlint-disable-next-line restricted/no-browser-globals -- runs inside the browser page, not app code
        (length) => Number(document.body.dataset["played"]) >= length,
        clip.length,
        { timeout: 10_000 },
      );
      expect(spoken).toBe(1);
    },
    200_000,
  );
});
