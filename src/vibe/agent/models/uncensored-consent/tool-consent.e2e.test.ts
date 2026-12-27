import { join } from "node:path";

import { eq } from "drizzle-orm";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect, vi } from "vitest";

import { DEFAULT_CHAT_MODEL_SELECTION } from "../../ai-stream/constants";
import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import { createIdleThread } from "../../ai-stream/testing/e2e-live-run";
import { seedFixtureThread } from "../../ai-stream/testing/fixture-seed";
import { fixtures } from "../../ai-stream/testing/fixtures.db";
import {
  runTestStream,
  toolResultRecord,
} from "../../ai-stream/testing/headless-test-runner";
import { STORAGE_KEYS } from "../../chat/constants";
import { ViewMode } from "../../chat/enum";
import { chatSettings } from "../../chat/settings/db";
import { DetailsDisplay } from "../../chat/settings/enum";
import * as embeddingService from "../../cortex/embeddings/service";
import { agentEnv } from "../../env";
import * as availability from "../../env-availability";
import {
  DEFAULT_IMAGE_GEN_MODEL_SELECTION,
  IMAGE_GEN_ALIAS,
} from "../../image-generation/constants";
import { ImageGenModelId } from "../../image-generation/models";
import { NO_SKILL_ID } from "../../skills/constants";
import { ModelSelectionType } from "../../skills/enum";
import type { FavoriteConfig } from "../../skills/favorites/db";
import consentEndpoints from "./definition";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);
const FIXTURES = "tool-consent-retry";
const imageTool = { toolId: IMAGE_GEN_ALIAS, requiresConfirmation: false };
const favorite: FavoriteConfig = {
  id: FIXTURES,
  skillId: NO_SKILL_ID,
  variantId: null,
  modelSelection: DEFAULT_CHAT_MODEL_SELECTION,
  voiceModelSelection: null,
  sttModelSelection: null,
  imageVisionModelSelection: null,
  videoVisionModelSelection: null,
  audioVisionModelSelection: null,
  imageGenModelSelection: {
    ...DEFAULT_IMAGE_GEN_MODEL_SELECTION,
    selectionType: ModelSelectionType.MANUAL,
    manualModelId: ImageGenModelId.CHROMA,
  },
  musicGenModelSelection: null,
  videoGenModelSelection: null,
  availableTools: [imageTool],
  pinnedTools: [imageTool],
  deniedTools: null,
  compactTrigger: null,
  memoryLimit: null,
  promptAppend: null,
};

describe("E2E: consent for a tool in a chat", () => {
  const e2e = useE2E("agent/tool-consent");

  e2e.it(
    "shows 18+ consent in compact chat and allows the next turn to retry",
    async ({ page, context, loginAs, gotoReady, capture, cleanup }) => {
      // Only the consent HTTP request goes to the shared dev server. The
      // fixture-driven chat turns run in-process with live inference blocked.
      const currentAvailability = await availability.getEnvAvailability();
      const previousReplayOnly = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
      process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
      const previousRouterKey = agentEnv.OPENROUTER_API_KEY;
      const previousVeniceDevKey = agentEnv.VENICE_AI_DEV_API_KEY;
      const previousVeniceKey = agentEnv.VENICE_AI_API_KEY;
      agentEnv.OPENROUTER_API_KEY = "local-provider-fixture";
      agentEnv.VENICE_AI_DEV_API_KEY = "local-provider-fixture";
      agentEnv.VENICE_AI_API_KEY = "hosted-provider-fixture";
      const readyProviders = vi
        .spyOn(availability, "getEnvAvailability")
        .mockResolvedValue({
          ...currentAvailability,
          openRouter: true,
          veniceAI: true,
          unbottledSystem: false,
          unbottledForce: false,
        });
      // Background indexing includes each generated file's unique storage path.
      const embedding = vi
        .spyOn(embeddingService, "generateEmbeddingWithCost")
        .mockResolvedValue(null);
      cleanup(() => {
        embedding.mockRestore();
        readyProviders.mockRestore();
        agentEnv.OPENROUTER_API_KEY = previousRouterKey;
        agentEnv.VENICE_AI_DEV_API_KEY = previousVeniceDevKey;
        agentEnv.VENICE_AI_API_KEY = previousVeniceKey;
        if (previousReplayOnly === undefined) {
          delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
        } else {
          process.env["VIBE_FIXTURE_REPLAY_ONLY"] = previousReplayOnly;
        }
        return Promise.resolve();
      });

      const account = await createE2ECreditUser("tool-consent", 100);
      cleanup(account.remove);
      const threadId = await createIdleThread(account.user, "Tool consent");
      cleanup(async () => {
        await db.delete(fixtures).where(eq(fixtures.threadId, threadId));
      });
      await seedFixtureThread(threadId, FIXTURES, false);
      await db
        .insert(chatSettings)
        .values({
          userId: account.user.id,
          viewMode: ViewMode.LINEAR,
          detailsDisplay: DetailsDisplay.COMPACT,
        })
        .onConflictDoUpdate({
          target: chatSettings.userId,
          set: { viewMode: ViewMode.LINEAR, detailsDisplay: DetailsDisplay.COMPACT },
        });
      await loginAs(account.user);
      await page.setViewportSize({ width: 1280, height: 1000 });
      await context.addInitScript((key) => {
        // oxlint-disable-next-line restricted/no-browser-globals -- browser setup
        localStorage.setItem(key, "true");
      }, STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN);
      const threadPath = `/threads/private/${threadId}`;
      const options = {
        user: account.user,
        threadId,
        favoriteConfig: favorite,
        toolExecutionContext: makeHeadlessContext(undefined, threadId, "UTC"),
      };
      const blocked = await runTestStream({
        ...options,
        prompt: "Generate a small red circle on a white background with Chroma.",
      });
      expect(blocked.result.success, JSON.stringify(blocked.result)).toBe(true);
      const failedTool = blocked.messages.find(
        (msg) => msg.toolCall?.toolName === IMAGE_GEN_ALIAS && msg.toolCall.error,
      );
      expect(failedTool?.toolCall?.error?.errorType.errorKey).toBe(
        ErrorResponseTypes.CONSENT_REQUIRED.errorKey,
      );
      expect(failedTool?.toolCall?.error?.message).toContain(
        "Never ask them to type a confirmation",
      );

      const review = page.getByRole("button", { name: t("tool.review"), exact: true });
      await gotoReady(threadPath, async () => {
        await page.getByText("E2E Buyer", { exact: true }).filter({ visible: true }).first().waitFor();
        await review.waitFor();
      });
      const screenshotDir = process.env["TOOL_CONSENT_SCREENSHOTS"];
      if (screenshotDir) {
        await review.scrollIntoViewIfNeeded();
        await page.screenshot({ path: join(screenshotDir, "before.png") });
      }
      await review.click();
      const dialog = page.getByTestId("uncensored-consent-dialog");
      await dialog.waitFor();
      if (screenshotDir) {
        await page.screenshot({ path: join(screenshotDir, "dialog.png") });
      }
      const consent = await capture(consentEndpoints.POST, () =>
        page.getByTestId("uncensored-consent-agree").click(),
      );
      expect(consent.response).toMatchObject({
        success: true,
        data: { consented: true },
      });
      await dialog.waitFor({ state: "hidden" });
      await page.getByText(t("tool.saved"), { exact: true }).waitFor();
      if (screenshotDir) {
        await page.screenshot({ path: join(screenshotDir, "after.png") });
      }

      const retried = await runTestStream({
        ...options,
        prompt: "Please retry the Chroma image.",
      });
      expect(retried.result.success, JSON.stringify(retried.result)).toBe(true);
      const image = retried.messages.find(
        (msg) => msg.toolCall?.toolName === IMAGE_GEN_ALIAS && !msg.toolCall.error,
      );
      expect(toolResultRecord(image?.toolCall?.result)?.imageUrl).toEqual(
        expect.any(String),
      );
      await page.reload();
      await page.getByText("Image generated.", { exact: true }).waitFor();
      await review.waitFor({ state: "hidden" });
      const generatedImage = page.getByRole("img", {
        name: "A small red circle on a white background",
        exact: true,
      });
      await generatedImage.waitFor();
      await generatedImage.evaluate(async (element) => {
        if ("decode" in element && typeof element.decode === "function") {
          await element.decode();
        }
      });
      if (screenshotDir) {
        await generatedImage.scrollIntoViewIfNeeded();
        await page.screenshot({ path: join(screenshotDir, "retried.png") });
      }
    },
    120_000,
  );
});
