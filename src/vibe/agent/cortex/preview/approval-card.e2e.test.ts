/**
 * E2E: the card on which a chat asks before it changes files (T-256).
 *
 * Its name and both buttons are free on phone and desktop, what the user
 * adjusts on it is what gets saved, and for files on another instance it shows
 * that instance's file or says plainly that it cannot.
 */

import { describe, expect } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import {
  remoteConnections,
  SyncScopeSchema,
} from "next-vibe/remote-connection/db";
import { RemoteConnectionRepository } from "next-vibe/remote-connection/repository";
import { createTestSessionToken } from "next-vibe/tooling/testing/e2e/auth";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import type { Page } from "playwright";

import { until } from "../../ai-stream/testing/e2e-chat";
import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import { STORAGE_KEYS } from "../../chat/constants";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { NO_SKILL_ID } from "../../skills/constants";
import { CORTEX_DELETE_ALIAS, CORTEX_EDIT_ALIAS } from "../constants";
import { getNode } from "../repository";
import writeEndpoints from "../write/definition";
import { scopedTranslation } from "./i18n";

const FILE = "/documents/travel.md";
const { t } = scopedTranslation.scopedT("en-US");

async function save(
  user: JwtPrivatePayloadType,
  path: string,
  content: string,
): Promise<void> {
  const saved = await sendTestRequest({
    endpoint: writeEndpoints.POST,
    data: { path, content, createParents: true },
    user,
    toolExecutionContext: undefined,
  });
  expect(saved.success, saved.message).toBe(true);
}

/** A chat whose last word is a tool call that waits for the user. */
async function waitingChat(
  user: JwtPrivatePayloadType,
  args: Record<string, WidgetData>,
  options: { toolName?: string; model?: string } = {},
): Promise<string> {
  const threadId = crypto.randomUUID();
  const [question, answer] = [crypto.randomUUID(), crypto.randomUUID()];
  await db.insert(chatThreads).values({
    id: threadId,
    userId: user.id,
    leadId: user.leadId,
    title: "Travel rules",
    titleSetByUser: true,
    rootFolderId: DefaultFolderId.PRIVATE,
    defaultSkill: NO_SKILL_ID,
    syncEligible: false,
  });
  const at = Date.now();
  await db.insert(chatMessages).values([
    {
      id: question,
      threadId,
      role: ChatMessageRole.USER,
      content: "Please change it.",
      createdAt: new Date(at - 9000),
    },
    {
      id: answer,
      threadId,
      parentId: question,
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      content: "I need your approval for this.",
      createdAt: new Date(at - 8000),
    },
    {
      threadId,
      parentId: answer,
      role: ChatMessageRole.TOOL,
      isAI: true,
      createdAt: new Date(at - 7000),
      metadata: {
        toolCall: {
          toolCallId: crypto.randomUUID(),
          toolName: options.toolName ?? EXECUTE_TOOL_ALIAS,
          args,
          // Stored with every parked call, and no answer of the tool.
          result: {
            result: {
              status: "waiting_for_confirmation",
              toolName: options.toolName ?? EXECUTE_TOOL_ALIAS,
            },
          },
          waitingForConfirmation: true,
          requiresConfirmation: true,
          isConfirmed: false,
        },
      },
    },
  ]);
  return threadId;
}

/** Whether a click in the middle and at the left end of it would reach it. */
async function isFree(page: Page, selector: string): Promise<boolean> {
  return page.evaluate((target) => {
    const element = document.querySelector(target);
    if (!element) {
      return false;
    }
    const { left, top, width, height } = element.getBoundingClientRect();
    return [left + 6, left + width / 2, left + width - 6].every((x) => {
      const hit = document.elementFromPoint(x, top + height / 2);
      return hit !== null && element.contains(hit);
    });
  }, selector);
}

const CARD = '[id^="approval-"]';
const CONFIRM = '[data-testid="tool-confirm-button"]';
const PREVIEW = '[data-testid="cortex-change-preview"]';

describe("E2E: approval card for a file change", () => {
  const e2e = useE2E("cortex/approval-card", { fixtures: true });

  e2e.it(
    "keeps its name and both buttons clear of the bars",
    async ({ page, context, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("approval-clear", 0);
      cleanup(owner.remove);
      await loginAs(owner.user);
      await context.addInitScript(
        (key) => window.localStorage.setItem(key, "true"),
        STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN,
      );
      for (let n = 1; n <= 12; n++) {
        await save(
          owner.user,
          `/documents/old/draft-${n}.md`,
          `# Draft ${n}\n`,
        );
      }
      const threadId = await waitingChat(owner.user, {
        toolName: CORTEX_DELETE_ALIAS,
        input: { path: "/documents/old", recursive: true },
      });
      for (const [width, height] of [
        [1280, 900],
        [390, 844],
      ] as const) {
        await page.setViewportSize({ width, height });
        await gotoReady(`/threads/private/${threadId}`, async () => {
          await page.locator(PREVIEW).waitFor();
        });
        for (const part of [
          `${CARD} button`,
          CONFIRM,
          '[data-testid="tool-deny-button"]',
        ]) {
          await until(`${part} free at ${width} px`, () => isFree(page, part));
        }
        // Nothing is deleted yet: no result, no success mark.
        expect(await page.locator(`${CARD} .text-green-500`).count()).toBe(0);
      }
    },
  );

  e2e.it(
    "saves what the user adjusted before approving",
    async ({ page, context, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("approval-adjust", 200);
      cleanup(owner.remove);
      await loginAs(owner.user);
      await context.addInitScript(
        (key) => window.localStorage.setItem(key, "true"),
        STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN,
      );
      await save(owner.user, FILE, "# Travel\n\nHotel up to 120 euros.\n");
      const threadId = await waitingChat(owner.user, {
        toolName: CORTEX_EDIT_ALIAS,
        input: { path: FILE, find: "120 euros", replace: "140 euros" },
      });
      await gotoReady(`/threads/private/${threadId}`, async () => {
        await page.locator(PREVIEW).waitFor();
      });
      const card = page.locator(CARD);
      await card.getByText("Hotel up to 140 euros.").waitFor();
      await card.getByRole("button", { name: t("post.widget.adjust") }).click();
      const field = card.locator('[data-field="replace"]');
      await field.locator("input, textarea").fill("160 euros");
      // The preview follows the field.
      await card.getByText("Hotel up to 160 euros.").waitFor();
      await page.locator(CONFIRM).click();
      await until("the adjusted text is saved", async () => {
        const node = await getNode(owner.user.id, FILE);
        return node?.content?.includes("Hotel up to 160 euros.") ?? false;
      });
      await page.locator(CONFIRM).waitFor({ state: "detached" });
    },
  );

  e2e.it(
    "asks the instance that has the file, or says that it cannot",
    async ({ page, context, gotoReady, loginAs, cleanup, baseUrl }) => {
      const owner = await createE2ECreditUser("approval-remote", 0);
      cleanup(owner.remove);
      const peer = await createE2ECreditUser("approval-peer", 0);
      cleanup(peer.remove);
      await loginAs(owner.user);
      await context.addInitScript(
        (key) => window.localStorage.setItem(key, "true"),
        STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN,
      );
      // The same path on both sides: only the text tells them apart.
      await save(owner.user, FILE, "# Travel\n\nMine: up to 120 euros.\n");
      await save(peer.user, FILE, "# Travel\n\nThere: up to 120 euros.\n");
      const session = await createTestSessionToken(peer.user);
      expect(session.success).toBe(true);
      if (!session.success) {
        return;
      }
      await db.insert(remoteConnections).values({
        userId: owner.user.id,
        instanceId: "studio",
        remoteUrl: baseUrl,
        token: RemoteConnectionRepository.encryptToken(session.data),
        leadId: peer.user.leadId,
        isActive: true,
        syncScope: SyncScopeSchema.parse({}),
      });
      const edit = { path: FILE, find: "120", replace: "140" };
      const reached = await waitingChat(owner.user, {
        toolName: CORTEX_EDIT_ALIAS,
        instanceId: "studio",
        input: edit,
      });
      await gotoReady(`/threads/private/${reached}`, async () => {
        await page.locator(PREVIEW).waitFor();
      });
      const card = page.locator(CARD);
      await card.getByText("There: up to 140 euros.").waitFor();
      expect(await card.getByText("Mine:").count()).toBe(0);
      expect(
        await card
          .getByText(t("post.widget.onInstance", { instance: "studio" }))
          .count(),
      ).toBe(1);

      const unknown = await waitingChat(owner.user, {
        toolName: `cellar__${CORTEX_EDIT_ALIAS}`,
        input: edit,
      });
      await gotoReady(`/threads/private/${unknown}`, async () => {
        await page.locator(PREVIEW).waitFor();
      });
      await card
        .getByText(t("post.problems.unreachable", { instance: "cellar" }))
        .waitFor();
      expect(await card.getByText("Mine:").count()).toBe(0);
    },
  );
});
