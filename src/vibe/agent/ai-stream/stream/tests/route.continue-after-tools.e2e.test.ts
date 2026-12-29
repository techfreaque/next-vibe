import { copyFileSync, mkdirSync, rmdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, spyOn } from "bun:test";
import { and, eq, or } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { z } from "zod";

import { creditTransactions, creditWallets } from "@/credits/db";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { scopedTranslation as messagesTranslation } from "../../../chat/threads/[threadId]/messages/i18n";
import * as messageEmbedding from "../../../cortex/embeddings/message-embed";
import * as cortexIndex from "../../../cortex/embeddings/sync-listed";
import { UNCENSORED_CONSENT_VERSION } from "../../../models/uncensored-consent/constants";
import { NO_SKILL_ID } from "../../../skills/constants";
import { ChatModelId } from "../../models";
import { AiStreamRepository } from "../../repository";
import { StreamErrorType } from "../../repository/run-state/constants";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { cacheDir, isFixtureReplayOnly } from "../../testing/fetch-cache";
import { seedFixtureThread } from "../../testing/fixture-seed";
import { fixtures } from "../../testing/fixtures.db";
import { scopedTranslation } from "../i18n";

describe("Continue after a saved tool result", () => {
  const e2e = useE2E("continue-after-tools");

  e2e.it(
    "starts one new turn on the saved branch and charges that reply once",
    async ({ page, context, gotoReady, loginAs, cleanup }) => {
      expect(isFixtureReplayOnly(undefined)).toBe(true);
      const buyer = await createE2ECreditUser("continue-after-tools", 50);
      cleanup(buyer.remove);
      await db
        .update(users)
        .set({
          uncensoredConsentAt: new Date(),
          uncensoredConsentVersion: UNCENSORED_CONSENT_VERSION,
        })
        .where(eq(users.id, buyer.user.id));
      await loginAs(buyer.user);
      const embedUser = spyOn(
        messageEmbedding,
        "embedMessageContent",
      ).mockResolvedValue(null);
      const embedAssistant = spyOn(
        messageEmbedding,
        "embedAssistantMessageRow",
      ).mockResolvedValue();
      const syncThreadIndex = spyOn(
        cortexIndex,
        "syncThreadRows",
      ).mockResolvedValue();
      cleanup(async () => {
        embedUser.mockRestore();
        embedAssistant.mockRestore();
        syncThreadIndex.mockRestore();
      });

      const threadId = crypto.randomUUID();
      const prefix = `continue-after-tools-${threadId}`;
      const fixtureDir = cacheDir(prefix);
      const fixtureFile = join(fixtureDir, "0001-atlas-uncensored-lm-res.json");
      mkdirSync(fixtureDir, { recursive: true });
      copyFileSync(
        join(
          cacheDir("flat-request-billing"),
          "0002-atlas-uncensored-lm-res.json",
        ),
        fixtureFile,
      );
      cleanup(async () => {
        unlinkSync(fixtureFile);
        rmdirSync(fixtureDir);
        await db.delete(fixtures).where(eq(fixtures.threadId, threadId));
      });
      await seedFixtureThread(threadId, prefix, false);

      const rootFolderId = DefaultFolderId.PRIVATE;
      const model = ChatModelId.UNCENSORED_LM_V1_2;
      const promptId = crypto.randomUUID();
      const stepId = crypto.randomUUID();
      const toolId = crypto.randomUUID();
      const noticeId = crypto.randomUUID();
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const { t: chatT } = messagesTranslation.scopedT(defaultLocale);

      await db.insert(chatThreads).values({
        id: threadId,
        userId: buyer.user.id,
        leadId: buyer.user.leadId,
        title: "Continue fixture",
        titleSetByUser: true,
        rootFolderId,
        defaultModel: model,
        defaultSkill: NO_SKILL_ID,
        syncEligible: false,
      });
      await db.insert(chatMessages).values([
        {
          id: promptId,
          threadId,
          role: ChatMessageRole.USER,
          authorId: buyer.user.id,
          content: "Run the fixture lookup.",
        },
        {
          id: stepId,
          threadId,
          parentId: promptId,
          sequenceId: stepId,
          role: ChatMessageRole.ASSISTANT,
          isAI: true,
          model,
          content: "I started the audit.",
        },
        {
          id: toolId,
          threadId,
          parentId: stepId,
          sequenceId: stepId,
          role: ChatMessageRole.TOOL,
          isAI: true,
          model,
          metadata: {
            toolCall: {
              toolCallId: "saved-lookup",
              toolName: "fixture_lookup",
              args: {},
              result: "Saved fixture result",
              status: "completed",
            },
          },
        },
        {
          id: noticeId,
          threadId,
          parentId: toolId,
          sequenceId: stepId,
          role: ChatMessageRole.ERROR,
          errorType: StreamErrorType.TURN_ENDED_AFTER_TOOLS,
          content: t("info.turnEndedAfterTools"),
        },
      ]);
      const requests: string[] = [];
      const continued = Promise.withResolvers<string | null>();
      await context.route(
        (url) =>
          /^\/api\/[^/]+\/vibe\/agent\/ai-stream\/stream\/?$/u.test(
            url.pathname,
          ),
        async (route) => {
          if (route.request().method() !== "POST") {
            await route.continue();
            return;
          }
          // Run this request in the replay-only test process so a missing
          // fixture can never reach a provider via the shared dev server.
          const input = z
            .object({
              threadId: z.literal(threadId),
              operation: z.literal("send"),
              parentMessageId: z.literal(noticeId),
              userMessageId: z.uuid(),
              content: z.literal(
                chatT("errorActions.continueAfterToolsPrompt"),
              ),
            })
            .safeParse(route.request().postDataJSON());
          if (!input.success || requests.length > 0) {
            continued.resolve(null);
            await route.abort();
            return;
          }
          requests.push(input.data.parentMessageId);
          const result = await AiStreamRepository.createAiStream({
            locale: defaultLocale,
            logger: createEndpointLogger(false, defaultLocale),
            user: buyer.user,
            t,
            awaitResult: true,
            request: undefined,
            subAgentDepth: 0,
            excludeMemories: true,
            skipUncensoredConsentGate: true,
            fixtureScopeId: threadId,
            toolsOverride: {},
            data: {
              ...input.data,
              rootFolderId,
              model,
              skill: NO_SKILL_ID,
              role: ChatMessageRole.USER,
              favoriteConfig: null,
              toolConfirmations: null,
              messageHistory: [],
              voiceMode: { enabled: false },
              audioInput: { file: null },
              resumeToken: null,
              timezone: "UTC",
              attachments: null,
              executionContext: { mode: "local" },
            },
          });
          await route.fulfill({ json: result });
          continued.resolve(result.success ? input.data.userMessageId : null);
        },
      );

      const action = page.getByRole("button", {
        name: chatT("errorActions.continue"),
        exact: true,
      });
      await gotoReady(`/threads/private/${threadId}`, async () => {
        await page.locator('[data-hydrated] textarea[name="prompt"]').waitFor();
        await action.waitFor();
      });
      expect(
        await page
          .getByText(t("info.turnEndedAfterTools"), { exact: true })
          .isVisible(),
      ).toBe(true);
      expect(requests).toEqual([]);
      await action.click();
      // A brand-new test account may need to finish the selector setup first.
      const setup = page.getByRole("button", {
        name: t("onboarding.setup.start"),
      });
      const firstOutcome = await Promise.race([
        setup.waitFor({ timeout: 15_000 }).then(() => "setup"),
        continued.promise.then(() => "sent"),
      ]);
      if (firstOutcome === "setup") {
        await setup.click();
        await setup.waitFor({ state: "hidden" });
        await action.click();
      }
      const continuedId = await continued.promise;
      expect(continuedId).toBeTruthy();
      expect(requests).toEqual([noticeId]);

      const [rows, charges, counter] = await Promise.all([
        db
          .select({
            role: chatMessages.role,
            id: chatMessages.id,
            parent: chatMessages.parentId,
          })
          .from(chatMessages)
          .where(eq(chatMessages.threadId, threadId)),
        db
          .select({
            amount: creditTransactions.amount,
            assistantMessageId: creditTransactions.assistantMessageId,
          })
          .from(creditTransactions)
          .innerJoin(
            creditWallets,
            eq(creditTransactions.walletId, creditWallets.id),
          )
          .where(
            and(
              or(
                eq(creditWallets.userId, buyer.user.id),
                eq(creditWallets.leadId, buyer.user.leadId),
              ),
              eq(creditTransactions.modelId, model),
            ),
          ),
        db
          .select({ value: fixtures.counter })
          .from(fixtures)
          .where(eq(fixtures.threadId, threadId)),
      ]);
      expect(
        rows
          .filter(({ role }) => role === ChatMessageRole.TOOL)
          .map(({ id }) => id),
      ).toEqual([toolId]);
      expect(rows.find(({ id }) => id === continuedId)?.parent).toBe(noticeId);
      const reply = rows.find(
        ({ parent, role }) =>
          parent === continuedId && role === ChatMessageRole.ASSISTANT,
      );
      expect(reply).toBeDefined();
      expect(charges).toHaveLength(1);
      expect(charges[0]?.assistantMessageId).toBe(reply?.id ?? null);
      expect(charges[0]?.amount).toBeLessThan(0);
      expect(counter[0]?.value).toBe(1);
      await gotoReady(`/threads/private/${threadId}`, () =>
        page.getByText("The lookup is complete.", { exact: true }).waitFor(),
      );
    },
  );
});
