/**
 * E2E: "Thinking" shows only while the model thinks. An answer stopped during
 * its reasoning is over (T-281), and a message that waits behind a running
 * answer does not start a second one on the page (T-279).
 */
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { ChatModelId } from "../../../../../ai-stream/models";
import { scopedTranslation as streamTranslation } from "../../../../../ai-stream/stream/i18n";
import { until } from "../../../../../ai-stream/testing/e2e-chat";
import { chatMessages, chatThreads } from "../../../../db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../../../testing/e2e-seed";
import { scopedTranslation } from "../i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);
const rootFolderId = DefaultFolderId.PRIVATE;
const model = ChatModelId.UNCENSORED_LM_V1_2;
const shots = process.env["THINKING_SCREENSHOTS"];

async function seedAnswer(
  owner: E2EAccount,
  threadId: string,
  content: string,
  metadata: typeof chatMessages.$inferInsert.metadata,
): Promise<void> {
  const parentId = await seedMessage(owner, threadId, "First question");
  const id = await seedMessage(owner, threadId, content, {
    parentId,
    role: ChatMessageRole.ASSISTANT,
  });
  await db
    .update(chatMessages)
    .set({ metadata, isAI: true, model, sequenceId: crypto.randomUUID() })
    .where(eq(chatMessages.id, id));
}

describe("E2E: thinking ends with the answer", () => {
  const e2e = useE2E("chat/finished-thinking");
  for (const [size, viewport] of Object.entries({
    desktop: { width: 1280, height: 800 },
    phone: { width: 390, height: 844 },
  })) {
    e2e.it(
      `an answer stopped while it thought is over (${size})`,
      async (fixtures) => {
        const { cleanup, context, gotoReady, page, uniqueEmail } = fixtures;
        const owner = await createE2EUser(uniqueEmail("stopped"));
        cleanup(() => deleteE2EUser(owner));
        await seedPublicChatConsent(owner);
        const threadId = await seedThread(owner, {
          rootFolderId,
          title: "Stopped",
        });
        // Stored the way answers were before the fix.
        await seedAnswer(owner, threadId, "<think>Reading the plan\n", {
          finishReason: "stopped",
        });
        await page.setViewportSize(viewport);
        await suppressOnboarding(context);
        await signInAs(fixtures, owner);
        await gotoReady(`/threads/${rootFolderId}/${threadId}`, () =>
          page.getByText(t("widget.steps.thoughtProcess")).first().waitFor(),
        );
        for (const running of [
          t("widget.steps.thinking"),
          t("generationProgress.thinking"),
        ]) {
          expect(await page.getByText(running, { exact: true }).count()).toBe(
            0,
          );
        }
        if (shots) {
          await page.screenshot({ path: `${shots}/stopped-${size}.png` });
        }
      },
    );

    e2e.it(
      `a waiting message starts no second answer (${size})`,
      async (fixtures) => {
        const { cleanup, context, gotoReady, page, uniqueEmail } = fixtures;
        const owner = await createE2EUser(uniqueEmail("waiting"));
        cleanup(() => deleteE2EUser(owner));
        await seedPublicChatConsent(owner);
        const threadId = await seedThread(owner, {
          rootFolderId,
          title: "Waiting",
        });
        await seedAnswer(owner, threadId, "<think>Reading the plan\n", {
          isStreaming: true,
        });
        const runId = crypto.randomUUID();
        const beat = async (): Promise<void> => {
          await db
            .update(chatThreads)
            .set({
              streamingState: ThreadStreamingState.STREAMING,
              streamingRunId: runId,
              streamingHeartbeatRunId: runId,
              streamingHeartbeatAt: new Date(),
            })
            .where(eq(chatThreads.id, threadId));
        };
        await beat();
        // Without a sign of life the server ends the run as lost.
        const heart = setInterval(() => void beat(), 2000);
        cleanup(async () => clearInterval(heart));
        await page.setViewportSize(viewport);
        await suppressOnboarding(context);
        await signInAs(fixtures, owner);
        // The server stores the message, its answer to the page is still open.
        const answered = Promise.withResolvers<void>();
        cleanup(async () => answered.resolve());
        await page.route("**/agent/ai-stream/stream*", async (route) => {
          if (route.request().method() !== "POST") {
            return route.continue();
          }
          const response = await route.fetch();
          await answered.promise;
          return route.fulfill({ response });
        });
        const composer = page.locator('textarea[name="prompt"]').first();
        await gotoReady(`/threads/${rootFolderId}/${threadId}`, async () => {
          await page
            .locator("[data-hydrated]")
            .first()
            .waitFor({ state: "attached" });
          await composer.waitFor();
        });
        await composer.fill("Second question");
        // On a phone Enter starts a new line.
        await page
          .getByRole("button", {
            name: streamTranslation.scopedT(defaultLocale).t("actions.sendMessage"),
            exact: true,
          })
          .filter({ visible: true })
          .click();
        const waits = async (): Promise<boolean> => {
          const rows = await db
            .select({ metadata: chatMessages.metadata })
            .from(chatMessages)
            .where(eq(chatMessages.threadId, threadId));
          return rows.some(({ metadata }) => metadata?.isQueued === true);
        };
        await until("the message waits on the server", waits);
        await page.getByText("Second question").first().waitFor();
        await page.waitForTimeout(2500);
        if (shots) {
          await page.screenshot({ path: `${shots}/waiting-${size}.png` });
        }
        // The line of an answer that is about to start.
        expect(
          await page.getByText(t("generationProgress.thinking")).count(),
        ).toBe(0);
        expect(await waits()).toBe(true);
      },
    );
  }
});
