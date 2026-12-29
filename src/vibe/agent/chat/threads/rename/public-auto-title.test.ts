/**
 * Auto-title for Public threads: execute-tool is denied in Public, so the
 * per-turn prompt must ask for a DIRECT rename-thread call, and the AI's call
 * (thread id from the stream context only) must land on the owner's thread.
 * Readers' turns never get the instruction and cannot rename.
 *
 * Real DB; every row created here is removed afterwards.
 */
import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { db } from "next-vibe/database";
import { HelpRepository } from "next-vibe/help-tool/repository";
import { Platform } from "next-vibe/platforms/platforms";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { ChatModelId, getChatModelById } from "../../../ai-stream/models";
import { ToolsSetupHandler } from "../../../ai-stream/repository/setup/tools-setup-handler";
import { chatThreads } from "../../db";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedFolder,
  seedPublicChatConsent,
  seedThread,
} from "../../testing/e2e-seed";
import { THREAD_RENAME_ALIAS } from "./constants";
import definitions from "./definition";
import { openingTitle } from "./opening-title";
import { threadRenameFragment } from "./system-prompt";

const logger = createEndpointLogger(false, defaultLocale);
const rootFolderId = DefaultFolderId.PUBLIC;

it("asks the owner's AI for a direct rename and stores the title it picks", async () => {
  const stamp = `public-auto-title-${crypto.randomUUID()}`;
  const accounts: E2EAccount[] = [];
  try {
    for (const name of ["owner", "reader"]) {
      const account = await createE2EUser(`${stamp}-${name}@example.invalid`);
      accounts.push(account);
      await seedPublicChatConsent(account);
    }
    const [owner, reader] = accounts;
    if (!owner || !reader) {
      return;
    }
    const folderId = await seedFolder(owner, rootFolderId, `${stamp} category`);
    // What ensureThread writes for a new thread: its opening words, no summary.
    const placeholder = openingTitle(
      "Which laptop should I buy?",
      defaultLocale,
    );
    const threadId = await seedThread(owner, {
      rootFolderId,
      folderId,
      title: placeholder,
      published: true,
    });
    const toolExecutionContext = {
      ...rootlessToolExecutionContext(),
      threadId,
      rootFolderId,
    };

    const prompt = (
      user: JwtPayloadType,
    ): ReturnType<typeof threadRenameFragment.build> =>
      threadRenameFragment.build({
        user,
        toolExecutionContext,
        logger,
        locale: defaultLocale,
        rootFolderId,
        subFolderId: folderId,
        threadId,
        isIncognito: false,
        isExposedFolder: true,
        callMode: false,
        skillId: null,
        subAgentDepth: 0,
      });

    const first = await prompt(owner.user);
    expect(first).toStartWith("[THREAD TITLE, AFTER YOUR ANSWER]");
    // execute-tool is denied in Public: routing the rename through it fails.
    expect(first).toContain(`${THREAD_RENAME_ALIAS} with arguments`);
    expect(first).not.toContain("execute-tool with arguments");
    expect(await prompt(reader.user)).toBeNull();
    expect(
      await prompt({ isPublic: true, leadId: crypto.randomUUID(), roles: [] }),
    ).toBeNull();

    const configuredTools = [
      { toolId: THREAD_RENAME_ALIAS, requiresConfirmation: false },
    ];
    for (const [user, mayRename] of [
      [owner.user, true],
      [reader.user, false],
    ] as const) {
      const offered = await ToolsSetupHandler.setupStreamingTools({
        modelConfig: getChatModelById(ChatModelId.GPT_5_NANO),
        pinnedTools: configuredTools,
        availableTools: configuredTools,
        confirmationOverrides: undefined,
        rootFolderId,
        user,
        locale: defaultLocale,
        logger,
        systemPrompt: "",
        toolConfirmationResults: [],
        toolExecutionContext,
      });
      expect(Boolean(offered.tools?.[THREAD_RENAME_ALIAS])).toBe(mayRename);
      expect(offered.activeToolNames?.has(THREAD_RENAME_ALIAS)).toBe(mayRename);

      const help = await HelpRepository.getTools(
        { toolName: THREAD_RENAME_ALIAS, page: undefined, pageSize: undefined },
        user,
        defaultLocale,
        Platform.AI,
        logger,
        { ...toolExecutionContext, availableToolsOverride: configuredTools },
      );
      expect(help.success && help.data.tools?.map(({ name }) => name)).toEqual(
        mayRename ? [THREAD_RENAME_ALIAS] : [],
      );
      if (mayRename && help.success) {
        expect(help.data.hint).toContain(
          `Call ${THREAD_RENAME_ALIAS} directly`,
        );
      }
    }

    // The AI's call carries no threadId: it comes from the stream context.
    const rename = (
      user: JwtPayloadType,
      title: string,
      description: string,
    ): ReturnType<typeof sendTestRequest<typeof definitions.PATCH>> =>
      sendTestRequest({
        endpoint: definitions.PATCH,
        toolExecutionContext,
        user,
        data: { title, description },
        platform: Platform.AI,
      });
    const title = "Comparing night trains to Rome";
    const description =
      "The user compares night train routes from Vienna to Rome.";
    const renamed = await rename(owner.user, title, description);
    expect(renamed.success, JSON.stringify(renamed)).toBe(true);
    if (renamed.success) {
      expect(renamed.data).toMatchObject({
        updatedThreadId: threadId,
        updatedTitle: title,
        updatedPreview: description,
      });
    }
    expect(
      (await rename(reader.user, "Hijacked title", "Not the owner")).success,
    ).toBe(false);

    const [stored] = await db
      .select({
        title: chatThreads.title,
        description: chatThreads.description,
        folderId: chatThreads.folderId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    expect(stored).toEqual({ title, description, folderId });

    // Titled now: the next turn only renames for a new subject.
    const next = await prompt(owner.user);
    expect(next).toStartWith(
      `[THREAD TITLE] Current title "${title}" / "${description}"`,
    );
    expect(next).toContain(`${THREAD_RENAME_ALIAS} with arguments`);
  } finally {
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
