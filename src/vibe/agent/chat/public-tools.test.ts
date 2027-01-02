/**
 * A chat everybody reads runs no tool that answers with the writer's own data,
 * whichever way the tool is called.
 */

import { describe, expect, it, spyOn } from "bun:test";
import { calledTool } from "next-vibe/execute-tool/repository/called-names";
import { allToolNames } from "next-vibe/core/core-utils/path";
import {
  DefaultFolderId,
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { CallbackMode, EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { ExecuteToolGuards } from "next-vibe/execute-tool/repository/guards";
import { HelpRepository } from "next-vibe/help-tool/repository";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as aiTranslation } from "next-vibe/platforms/ai/i18n";
import { Platform } from "next-vibe/platforms/platforms";

import { aiToolPolicy } from "@/generated/endpoints/meta/ai-tool-policy";

import { fail, ErrorResponseTypes } from "next-vibe/core/route/response.schema";

import { scopedTranslation as streamTranslation } from "../ai-stream/stream/i18n";
import { AiStreamRepository } from "../ai-stream/repository";
import { HeadlessRun } from "../ai-stream/run/headless-run";
import { ChatModelId } from "../ai-stream/models";
import { ownCortexPath } from "../tools/fetch-url-content/own-files";
import { cortexDownloadUrl } from "../cortex/_shared/document-download";
import { chatReachesInstances } from "./config";
import { toolsClosedInPublicChat } from "./public-tools";

const logger = createEndpointLogger(false, defaultLocale);
const user = {
  isPublic: false as const,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER, UserPermissionRole.ADMIN],
};
const chat = (
  rootFolderId: DefaultFolderId,
  startedInPublic?: boolean,
): ToolExecutionContext => ({
  ...makeHeadlessContext(undefined, undefined, "UTC"),
  rootFolderId,
  startedInPublic,
});
const readByAll = {
  "a public chat": chat(DefaultFolderId.PUBLIC),
  "a helper it started": chat(DefaultFolderId.BACKGROUND, true),
};
const privateChat = chat(DefaultFolderId.PRIVATE);

const ACCOUNT_TOOLS = [
  "user-me",
  "credits-history",
  "support-tickets",
  "contact-form",
  "thread-messages",
  "media-history",
  "favorites",
  "remote-connections",
  "payment-invoice-list",
];

describe.each(Object.entries(readByAll))("tools in %s", (_name, context) => {
  const permissions = (): ReturnType<typeof ExecuteToolGuards.permissionsIn> =>
    ExecuteToolGuards.permissionsIn(context, {
      user,
      logger,
      applyAiPreferences: false,
    });

  it("closes every tool whose definition does not open it", async () => {
    const open = new Set(
      aiToolPolicy
        .filter(({ allowedInPublicChat }) => allowedInPublicChat)
        .map(({ toolName }) => toolName),
    );
    const resolved = await permissions();
    const callable = [...allToolNames()].filter(
      (name) => ExecuteToolGuards.checkToolPermission(name, resolved) === null,
    );
    expect(new Set(callable)).toEqual(open);
  });

  it.each(ACCOUNT_TOOLS)("closes %s under every spelling that runs it", async (tool) => {
    expect(allToolNames().has(tool)).toBe(true);
    const resolved = await permissions();
    for (const spelling of [
      tool,
      ` ${tool} `,
      tool.replaceAll("-", "_"),
      `<tool>${tool}`,
    ]) {
      expect(calledTool(spelling), spelling).toBe(tool);
      expect(
        ExecuteToolGuards.checkToolPermission(spelling, resolved),
        spelling,
      ).toBe("denied");
    }
  });

  it("refuses the call itself and says where it works", async () => {
    const t = aiTranslation.scopedT(defaultLocale).t;
    for (const toolName of ["user-me", "user_me"]) {
      const refusal = await ExecuteToolGuards.preflight({
        ctx: {
          toolName,
          user,
          locale: defaultLocale,
          logger,
          t,
          toolExecutionContext: context,
          platform: Platform.AI,
        },
        callbackMode: null,
        instanceId: undefined,
        input: {},
      });
      expect(refusal?.success, toolName).toBe(false);
      expect(refusal?.message).toContain("only in a private chat");
    }
    const remote = await ExecuteToolGuards.checkFolderRestrictions({
      data: { toolName: "user-me", input: {}, callbackMode: CallbackMode.WAIT },
      toolName: "user-me",
      instanceId: "hermes",
      toolExecutionContext: context,
      locale: defaultLocale,
      logger,
      t,
    });
    expect(remote?.success).toBe(false);
  });

  it("gives a helper no account data through its pre-calls", async () => {
    const t = streamTranslation.scopedT(defaultLocale).t;
    const turn = spyOn(
      AiStreamRepository,
      "createAiStream",
    ).mockResolvedValue(
      fail({
        message: t("info.taskWatchdog"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
    );
    try {
      await HeadlessRun.runAndWait({
        data: {
          prompt: "fixture prompt",
          model: ChatModelId.CLAUDE_HAIKU_5_5,
          favoriteId: undefined,
          skill: undefined,
          appendThreadId: undefined,
          subFolderId: undefined,
          excludeMemories: true,
          rootFolderId: DefaultFolderId.INCOGNITO,
          preCalls: [{ routeId: "user-me", args: {} }],
        },
        // A guest needs no account row; the rule is the same for everybody.
        user: {
          isPublic: true,
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.PUBLIC],
        },
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext: context,
      });
      const calls = turn.mock.calls[0]?.[0].headlessIntake?.preCalls;
      expect(calls?.map(({ success }) => success)).toEqual([false]);
      expect(calls?.[0]?.error).toContain("only in a private chat");
    } finally {
      turn.mockRestore();
    }
  });

  it("finds none of them with tool-help", async () => {
    const found = await HelpRepository.getTools(
      { toolName: "user-me", page: 1, pageSize: 20 },
      user,
      defaultLocale,
      Platform.AI,
      logger,
      context,
    );
    expect(JSON.stringify(found)).not.toContain('"name":"user-me"');
  });

  it("reaches no connected instance and no Cortex file by its link", () => {
    expect(chatReachesInstances(context)).toBe(false);
    const link = cortexDownloadUrl("", defaultLocale, "/documents/a.md");
    expect(ownCortexPath(link, context)).toBeNull();
    expect(ownCortexPath(link, privateChat)).toBe("/documents/a.md");
  });
});

it("leaves private chats as they are", async () => {
  const resolved = await ExecuteToolGuards.permissionsIn(privateChat, {
    user,
    logger,
    applyAiPreferences: false,
  });
  for (const tool of [...ACCOUNT_TOOLS, EXECUTE_TOOL_ALIAS]) {
    expect(ExecuteToolGuards.checkToolPermission(tool, resolved), tool).toBeNull();
  }
  expect(chatReachesInstances(privateChat)).toBe(true);
  expect((await toolsClosedInPublicChat()).has("user-me")).toBe(true);
});
