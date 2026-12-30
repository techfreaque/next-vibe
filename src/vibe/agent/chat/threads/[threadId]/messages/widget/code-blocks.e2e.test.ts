/**
 * E2E: every code block of an answer has its box and copy button, also one
 * line without a language (T-286). Single backticks stay inline.
 */
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { scopedTranslation } from "next-vibe/ui/i18n";
import { describe, expect } from "vitest";

import { ChatModelId } from "../../../../../ai-stream/models";
import { until } from "../../../../../ai-stream/testing/e2e-chat";
import { chatMessages } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../../../testing/e2e-seed";

const { t } = scopedTranslation.scopedT(defaultLocale);
const copyCode = t("ui.markdown.copyCode");
const copied = t("ui.markdown.copied");
const rootFolderId = DefaultFolderId.PRIVATE;
const shots = process.env["CODE_BLOCK_SCREENSHOTS"];
const LIST = "bolt M4, nut M4, washer M4, spring 12 mm, bearing 608, ".repeat(6);

const ANSWER = [
  "One line, no language:",
  `\`\`\`\n${LIST}\n\`\`\``,
  "Named c++:",
  "```c++\nint parts = 6;\n```",
  "Indented:",
  "    bolt M4, nut M4",
  `Single backticks: \`${LIST}\``,
].join("\n\n");

describe("E2E: code blocks of an answer", () => {
  const e2e = useE2E("chat/code-blocks");
  for (const [size, viewport] of Object.entries({
    desktop: { width: 1280, height: 1000 },
    phone: { width: 390, height: 1000 },
  })) {
    e2e.it(`a one-line block can be copied (${size})`, async (fixtures) => {
      const { cleanup, context, gotoReady, page, uniqueEmail } = fixtures;
      const owner = await createE2EUser(uniqueEmail("code"));
      cleanup(() => deleteE2EUser(owner));
      await seedPublicChatConsent(owner);
      const threadId = await seedThread(owner, { rootFolderId, title: "Code" });
      const parentId = await seedMessage(owner, threadId, "Parts to copy");
      const id = await seedMessage(owner, threadId, ANSWER, {
        parentId,
        role: ChatMessageRole.ASSISTANT,
      });
      await db
        .update(chatMessages)
        .set({
          metadata: { finishReason: "stop" },
          isAI: true,
          model: ChatModelId.UNCENSORED_LM_V1_2,
          sequenceId: crypto.randomUUID(),
        })
        .where(eq(chatMessages.id, id));
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.setViewportSize(viewport);
      await suppressOnboarding(context);
      await signInAs(fixtures, owner);
      await gotoReady(`/threads/${rootFolderId}/${threadId}`, async () => {
        await page
          .locator("[data-hydrated]")
          .first()
          .waitFor({ state: "attached" });
        await page.getByText("Single backticks:").first().waitFor();
      });
      if (shots) {
        await page.waitForTimeout(1500);
        await page.screenshot({ path: `${shots}/${size}.png` });
      }
      const copy = page.getByTitle(copyCode);
      expect(await copy.count()).toBe(3);
      // A click before the page is ready does nothing.
      await until("the button says it copied", async () => {
        if (await page.getByText(copied, { exact: true }).isVisible()) {
          return true;
        }
        await copy.first().click();
        return false;
      });
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        LIST,
      );
    });
  }
});
