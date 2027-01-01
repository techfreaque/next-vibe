/**
 * E2E: the card on which a chat asks before it changes files (T-256).
 *
 * Its name and both buttons are free on phone and desktop, what the user
 * adjusts on it is what gets saved, an approved call runs with the values it
 * was shown with, whatever their type, a declined one never runs, and for files
 * on another instance it shows that instance's file or says that it cannot.
 */

import { describe, expect } from "bun:test";
import { and, desc, eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import {
  CallbackMode,
  EXECUTE_TOOL_ALIAS,
} from "next-vibe/execute-tool/constants";
import { RouteExecuteRepository } from "next-vibe/execute-tool/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as aiTranslation } from "next-vibe/platforms/ai/i18n";
import { Platform } from "next-vibe/platforms/platforms";
import { remoteConnections } from "next-vibe/remote-connection/db";
import { SyncScopeSchema } from "next-vibe/remote-connection/schema";
import { RemoteConnectionRepository } from "next-vibe/remote-connection/repository";
import { createTestSessionToken } from "next-vibe/tooling/testing/e2e/auth";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import type { Page } from "playwright";

import { until } from "../../ai-stream/testing/e2e-chat";
import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import { STORAGE_KEYS } from "../../chat/constants";
import { chatMessages, chatThreads, type ToolCall } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { CHAT_THREADS_ALIAS } from "../../chat/threads/constants";
import { VIDEO_GEN_ALIAS } from "../../media/video-generation/constants";
import { VideoGenModelId } from "../../media/video-generation/models";
import { NO_SKILL_ID } from "../../skills/constants";
import { isRule } from "../_shared/pinned-rules";
import {
  CORTEX_DELETE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_MKDIR_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_PIN_ALIAS,
  CORTEX_RESTORE_ALIAS,
  CORTEX_UNDO_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../constants";
import { cortexNodeRevisions, cortexNodes } from "../db";
import { CortexProtectionMode } from "../enum";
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
  options: { toolName?: string; result?: WidgetData } = {},
): Promise<string> {
  const threadId = crypto.randomUUID();
  const [question, answer] = [crypto.randomUUID(), crypto.randomUUID()];
  // The answer and its call belong together, as in every real chat.
  const sequenceId = crypto.randomUUID();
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
      sequenceId,
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      content: "I need your approval for this.",
      createdAt: new Date(at - 8000),
    },
    {
      threadId,
      parentId: answer,
      sequenceId,
      role: ChatMessageRole.TOOL,
      isAI: true,
      createdAt: new Date(at - 7000),
      metadata: {
        toolCall: {
          toolCallId: crypto.randomUUID(),
          toolName: options.toolName ?? EXECUTE_TOOL_ALIAS,
          args,
          // Stored with every parked call, and no answer of the tool.
          result: options.result ?? {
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
const DENY = '[data-testid="tool-deny-button"]';
const PREVIEW = '[data-testid="cortex-change-preview"]';

describe("E2E: approval card for a file change", () => {
  const e2e = useE2E("cortex/approval-card", { fixtures: true });

  e2e.it(
    "keeps Confirm disabled until the wrapped video duration and resolution render",
    async ({ page, context, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("approval-video-delayed", 0);
      cleanup(owner.remove);
      await loginAs(owner.user);
      await context.addInitScript(
        (key) => window.localStorage.setItem(key, "true"),
        STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN,
      );
      const threadId = await waitingChat(owner.user, {
        toolName: VIDEO_GEN_ALIAS,
        callbackMode: CallbackMode.APPROVE,
        input: {
          model: VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE,
          prompt: "A ferry crosses the harbor at dusk",
          duration: 10,
          resolution: "720p",
        },
      });
      const release = Promise.withResolvers<void>();
      const requested = Promise.withResolvers<void>();
      const isVideoWidget = (url: URL): boolean =>
        url.pathname.endsWith("/video-generation/widget.tsx");
      await page.route(isVideoWidget, async (route) => {
        requested.resolve();
        await release.promise;
        await route.continue().catch(() => undefined);
      });
      try {
        await gotoReady(`/threads/private/${threadId}`, () =>
          page.locator(DENY).waitFor(),
        );
        await requested.promise;
        expect(await page.locator(CONFIRM).isEnabled()).toBe(false);
        release.resolve();
        await page.getByText("Duration 10 s", { exact: true }).waitFor();
        await page.getByText("Resolution 720p", { exact: true }).waitFor();
        await until("Confirm available after the video details", () =>
          page.locator(CONFIRM).isEnabled(),
        );
      } finally {
        release.resolve();
        await page.unroute(isVideoWidget);
      }
    },
  );

  e2e.it(
    "keeps Confirm disabled until direct and wrapped file previews arrive",
    async ({ page, context, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("approval-preview-delayed", 0);
      cleanup(owner.remove);
      await loginAs(owner.user);
      await context.addInitScript(
        (key) => window.localStorage.setItem(key, "true"),
        STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN,
      );
      for (const wrapped of [false, true]) {
        const input = {
          path: `/documents/delayed-${wrapped}.md`,
          content: "Visible proposed content",
        };
        const release = Promise.withResolvers<void>();
        const requested = Promise.withResolvers<void>();
        const isPreview = (url: URL): boolean =>
          url.pathname.endsWith("/vibe/agent/cortex/preview");
        await page.route(isPreview, async (route) => {
          requested.resolve();
          await release.promise;
          await route.continue().catch(() => undefined);
        });
        try {
          const threadId = await waitingChat(
            owner.user,
            wrapped ? { toolName: CORTEX_WRITE_ALIAS, input } : input,
            { toolName: wrapped ? EXECUTE_TOOL_ALIAS : CORTEX_WRITE_ALIAS },
          );
          await gotoReady(`/threads/private/${threadId}`, () =>
            page.locator(DENY).waitFor(),
          );
          await requested.promise;
          expect(await page.locator(CONFIRM).isEnabled()).toBe(false);
          expect(await page.locator(DENY).isEnabled()).toBe(true);
          release.resolve();
          await page.locator(PREVIEW).waitFor();
          await until("Confirm available after the preview", () =>
            page.locator(CONFIRM).isEnabled(),
          );
        } finally {
          release.resolve();
          await page.unroute(isPreview);
        }
      }
    },
  );

  e2e.it(
    "previews protected preferences in direct and wrapped approvals",
    async ({ page, context, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("approval-preferences", 200);
      cleanup(owner.remove);
      await loginAs(owner.user);
      await context.addInitScript(
        (key) => window.localStorage.setItem(key, "true"),
        STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN,
      );
      const path = "/memories/context/preferences.md";
      const before = "---\npinned: true\n---\n\nUse the blue notebook.\n";
      const after = before.replace("blue", "green");
      await save(owner.user, path, before);
      await db
        .update(cortexNodes)
        .set({ protectionMode: CortexProtectionMode.CONFIRM })
        .where(
          and(eq(cortexNodes.userId, owner.user.id), eq(cortexNodes.path, path)),
        );
      const file = (): ReturnType<typeof getNode> => getNode(owner.user.id, path);
      expect(isRule((await file())?.frontmatter ?? {})).toBe(true);

      for (const change of [
        { tool: CORTEX_WRITE_ALIAS, input: { path, content: after } },
        {
          tool: CORTEX_EDIT_ALIAS,
          input: { path, find: "blue", replace: "green" },
        },
        { tool: CORTEX_DELETE_ALIAS, input: { path } },
        {
          tool: CORTEX_MOVE_ALIAS,
          input: { from: path, to: "/memories/context/moved.md" },
        },
      ]) {
        for (const wrapped of [false, true]) {
          const { tool, input } = change;
          const execution = {
            ...makeHeadlessContext(undefined, undefined, "UTC"),
            headless: false,
            rootFolderId: DefaultFolderId.PRIVATE,
          };
          const args = { toolName: tool, input };
          const asked = await RouteExecuteRepository.execute(
            { ...args, callbackMode: CallbackMode.WAIT },
            owner.user,
            defaultLocale,
            createEndpointLogger(false, defaultLocale),
            aiTranslation.scopedT(defaultLocale).t,
            execution,
            Platform.AI,
          );
          expect(asked.success && asked.data.result).toMatchObject({
            status: "waiting_for_confirmation",
            toolName: tool,
          });
          const threadId = await waitingChat(owner.user, wrapped ? args : input, {
            toolName: wrapped ? EXECUTE_TOOL_ALIAS : tool,
            result: asked.success ? asked.data : undefined,
          });
          await gotoReady(`/threads/private/${threadId}`, async () => {
            await page.locator(CONFIRM).waitFor();
          });
          const preview = page.locator(PREVIEW);
          await preview.waitFor({ timeout: 10_000 });
          if (tool === CORTEX_WRITE_ALIAS || tool === CORTEX_EDIT_ALIAS) {
            await preview
              .getByText("Use the blue notebook.", { exact: true })
              .locator("..")
              .getByText("-", { exact: true })
              .waitFor();
            await preview
              .getByText("Use the green notebook.", { exact: true })
              .locator("..")
              .getByText("+", { exact: true })
              .waitFor();
          } else {
            await preview.getByText(path, { exact: true }).last().waitFor();
          }
          expect((await file())?.content).toBe(before);
          if (tool === CORTEX_WRITE_ALIAS) {
            await page.locator(CONFIRM).click();
            await until("the approved preferences are saved", async () =>
              (await file())?.content === after,
            );
            await page.locator(CONFIRM).waitFor({ state: "detached" });
            expect(isRule((await file())?.frontmatter ?? {})).toBe(true);
            expect((await file())?.protectionMode).toBe(CortexProtectionMode.CONFIRM);
            await save(owner.user, path, before);
          } else {
            await page.locator(DENY).click();
            await page.locator(DENY).waitFor({ state: "detached" });
            expect((await file())?.content).toBe(before);
          }
        }
      }
    },
    240_000,
  );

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
        for (const part of [`${CARD} button`, CONFIRM, DENY]) {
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
        // The yes/no field has to arrive as one, or the approved call fails.
        input: {
          path: FILE,
          find: "120 euros",
          replace: "140 euros",
          replaceAll: true,
        },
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
    "runs what the user approved, and nothing the user declined",
    async ({ page, context, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("approval-run", 200);
      cleanup(owner.remove);
      await loginAs(owner.user);
      await context.addInitScript(
        (key) => window.localStorage.setItem(key, "true"),
        STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN,
      );
      const { id: userId } = owner.user;
      const RULE = "/memories/travel-rule.md";
      const FOLDER = "/documents/receipts";
      await save(owner.user, FILE, "# Travel\n\nHotel up to 100 euros.\n");
      await save(owner.user, FILE, "# Travel\n\nHotel up to 120 euros.\n");
      await save(owner.user, RULE, "# Travel\n\nAlways by train.\n");
      await db
        .update(cortexNodes)
        .set({ protectionMode: CortexProtectionMode.CONFIRM })
        .where(eq(cortexNodes.userId, userId));
      const [version] = await db
        .select({ id: cortexNodeRevisions.id })
        .from(cortexNodeRevisions)
        .where(
          and(
            eq(cortexNodeRevisions.userId, userId),
            eq(cortexNodeRevisions.path, FILE),
          ),
        )
        .orderBy(desc(cortexNodeRevisions.createdAt))
        .limit(1);
      const text = async (path: string): Promise<string> =>
        (await getNode(userId, path))?.content ?? "";
      const pinned = async (): Promise<boolean> =>
        isRule((await getNode(userId, RULE))?.frontmatter ?? {});

      /** Clicks through the card and returns the call as it was kept. */
      const answer = async (
        args: Record<string, WidgetData>,
        button: string,
      ): Promise<ToolCall | undefined> => {
        const threadId = await waitingChat(owner.user, args);
        await gotoReady(`/threads/private/${threadId}`, async () => {
          await page.locator(button).waitFor();
        });
        await page.locator(button).click();
        let call: ToolCall | undefined;
        await until(`${String(args.toolName)} is answered`, async () => {
          const [message] = await db
            .select({ metadata: chatMessages.metadata })
            .from(chatMessages)
            .where(
              and(
                eq(chatMessages.threadId, threadId),
                eq(chatMessages.role, ChatMessageRole.TOOL),
              ),
            )
            .orderBy(chatMessages.createdAt)
            .limit(1);
          call = message?.metadata?.toolCall;
          return (
            call !== undefined &&
            !call.waitingForConfirmation &&
            // It is still running until one of the two is there.
            Boolean(call.result ?? call.error)
          );
        });
        return call;
      };
      const approve = async (
        toolName: string,
        input: Record<string, WidgetData>,
      ): Promise<void> => {
        const call = await answer({ toolName, input }, CONFIRM);
        expect(call?.error, toolName).toBeUndefined();
        expect(call?.isConfirmed, toolName).toBe(true);
        expect(JSON.stringify(call?.result), toolName).not.toContain(
          "waiting_for_confirmation",
        );
        expect(call?.args, toolName).toMatchObject({ input });
      };

      await approve(CORTEX_PIN_ALIAS, { path: RULE, pinned: true });
      expect(await pinned()).toBe(true);
      await approve(CORTEX_PIN_ALIAS, { path: RULE, pinned: false });
      expect(await pinned()).toBe(false);
      await approve(CORTEX_MKDIR_ALIAS, { path: FOLDER, createParents: true });
      expect(await getNode(userId, FOLDER)).not.toBeNull();
      await approve(CORTEX_RESTORE_ALIAS, {
        revisionId: version?.id ?? "",
        beforeChange: true,
      });
      expect(await text(FILE)).toContain("Hotel up to 100 euros.");
      const [restored] = await db
        .select()
        .from(cortexNodeRevisions)
        .where(
          and(
            eq(cortexNodeRevisions.userId, userId),
            eq(cortexNodeRevisions.path, FILE),
          ),
        )
        .orderBy(desc(cortexNodeRevisions.createdAt))
        .limit(1);
      await approve(CORTEX_UNDO_ALIAS, {
        changeId:
          restored?.requestId ?? restored?.changeSetId ?? restored?.id ?? "",
      });
      expect(await text(FILE)).toContain("Hotel up to 120 euros.");
      // Any other tool: a yes/no field, and numbers that are not one.
      await approve(CHAT_THREADS_ALIAS, {
        rootFolderId: DefaultFolderId.PRIVATE,
        isPinned: false,
        page: 1,
        limit: 1,
      });
      await approve("referral_earnings_list_GET", { offset: 0, limit: 1 });

      const declined = await answer(
        {
          toolName: CORTEX_EDIT_ALIAS,
          input: { path: FILE, find: "120 euros", replace: "200 euros" },
        },
        DENY,
      );
      expect(declined?.isDeclined).toBe(true);
      expect(declined?.error).toBeDefined();
      expect(await text(FILE)).toContain("Hotel up to 120 euros.");
      // The line that folds the calls says so, and counts nothing as failed.
      await page.getByText("1 declined").first().waitFor();
      expect(await page.getByText(/\d+ failed/).count()).toBe(0);

      // The user's own file list shows the new folder and the text.
      await gotoReady("/cortex?folder=/documents", async () => {
        await page.getByText("Receipts", { exact: true }).waitFor();
      });
      await page.getByRole("option", { name: "Travel" }).click();
      await page.getByRole("heading", { name: "Travel", exact: true }).waitFor();
      await page.getByText("Hotel up to 120 euros.").first().waitFor();
    },
    240_000,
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
      expect(await page.locator(CONFIRM).isEnabled()).toBe(false);
      expect(await page.locator(DENY).isEnabled()).toBe(true);
    },
  );
});
