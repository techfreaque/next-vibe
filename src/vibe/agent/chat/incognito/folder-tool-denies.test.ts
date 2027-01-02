/**
 * Incognito threads: execute-tool must stay callable. It is in the default
 * incognito tool set and the only way the AI reaches discoverable tools
 * (generate_image, rename-thread); denying it made "generate an image" fail
 * with Forbidden in every incognito chat (prod 2026-11-14/16). The tools it
 * must not reach are still refused per TARGET.
 */

import { describe, expect, it } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { ExecuteToolGuards } from "next-vibe/execute-tool/repository/guards";

import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { resolveChatMedia } from "next-vibe/platforms/ai/chat-arguments";

import { mayUseNamedAiRunSession } from "../../ai-stream/run/constants";
import { agentReach } from "../../ai-stream/run/owner";
import { cortexDownloadUrl } from "../../cortex/_shared/document-download";
import { cortexToolNames } from "../../cortex/_shared/tool-names";
import { CORTEX_READ_ALIAS } from "../../cortex/constants";
import { cortexGuideFragment } from "../../cortex/system-prompt";
import { IMAGE_GEN_ALIAS } from "../../media/image-generation/constants";
import { RUN_CODE_ALIAS } from "../../tools/run-code/constants";
import { CHAT_THREADS_ALIAS } from "../threads/constants";
import { THREAD_MEDIA_LIST_ALIAS } from "../threads/media/constants";
import { SEARCH_MESSAGES_ALIAS } from "../threads/search-messages/constants";
import { SEARCH_THREADS_ALIAS } from "../threads/search-threads/constants";
import { chatHasCortex, FOLDER_BLOCKED_CALLBACK_MODES } from "../config";

const logger = createEndpointLogger(false, "en-US");
const user = {
  isPublic: false as const,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};
const permissionsIn = (
  rootFolderId: DefaultFolderId,
  startedInPublic = false,
): ReturnType<typeof ExecuteToolGuards.resolveToolPermissions> =>
  ExecuteToolGuards.resolveToolPermissions({
    favoriteId: undefined,
    skillId: undefined,
    availableToolsOverride: null,
    pinnedToolsOverride: null,
    user,
    rootFolderId,
    startedInPublic,
    logger,
    applyAiPreferences: false,
  });
const promptIn = (
  rootFolderId: DefaultFolderId,
  memoryDisabled = false,
): ReturnType<typeof cortexGuideFragment.build> =>
  cortexGuideFragment.build({
    user,
    locale: "en-US",
    logger,
    rootFolderId,
    subFolderId: null,
    skillId: null,
    isIncognito: false,
    isExposedFolder: rootFolderId === DefaultFolderId.PUBLIC,
    headless: true,
    subAgentDepth: 0,
    toolExecutionContext: {
      ...rootlessToolExecutionContext(),
      rootFolderId,
      memoryDisabled,
    },
  });

describe("chats without Cortex", () => {
  it.each([DefaultFolderId.INCOGNITO, DefaultFolderId.PUBLIC])(
    "denies every Cortex tool there is in %s, also one added later",
    async (rootFolderId) => {
      const permissions = await permissionsIn(rootFolderId);
      const names = [...(await cortexToolNames())];
      expect(names.length).toBeGreaterThan(20);
      expect(
        names.filter(
          (name) =>
            ExecuteToolGuards.checkToolPermission(name, permissions) === null,
        ),
      ).toEqual([]);
      expect(chatHasCortex({ rootFolderId })).toBe(false);
    },
  );

  it.each([
    [DefaultFolderId.PUBLIC, false],
    [DefaultFolderId.BACKGROUND, true],
  ])("keeps private chats out of %s, started in public: %p", async (rootFolderId, startedInPublic) => {
    const permissions = await permissionsIn(rootFolderId, startedInPublic);
    for (const name of [
      CHAT_THREADS_ALIAS,
      SEARCH_MESSAGES_ALIAS,
      SEARCH_THREADS_ALIAS,
    ]) {
      expect(ExecuteToolGuards.checkToolPermission(name, permissions)).toBe(
        "denied",
      );
    }
    const context = {
      ...rootlessToolExecutionContext(),
      rootFolderId,
      startedInPublic,
    };
    expect(mayUseNamedAiRunSession(false, context)).toBe(false);
    expect(agentReach({ ...context, threadId: "chat" })).toEqual({
      threadId: "chat",
      folder: undefined,
    });
    expect(
      agentReach({ ...context, rootFolderId: DefaultFolderId.PRIVATE, startedInPublic: false }),
    ).toBeUndefined();
  });

  it("says where files go instead of /documents, and only there", async () => {
    const files = await promptIn(DefaultFolderId.PUBLIC);
    expect(files).toContain(RUN_CODE_ALIAS);
    expect(files).toContain("everyone who can read this chat");
    const memoryOff = await promptIn(DefaultFolderId.PRIVATE, true);
    expect(memoryOff).toContain("/outputs/");
    expect(memoryOff).not.toContain("everyone who can read this chat");
    expect(await promptIn(DefaultFolderId.PRIVATE)).not.toContain("/outputs/");
  });

  it("opens no Cortex file as the picture of a media tool", async () => {
    const noFiles = (): Promise<[]> => Promise.resolve([]);
    for (const reference of [
      "/documents/media/photo.png",
      "/uploads/images/a/photo.md",
      cortexDownloadUrl("", "en-US", "/documents/media/photo.png"),
      "cortex:7c0b6b3e-52a0-4a0c-9d3c-1f2e3d4c5b6a",
    ]) {
      const input = { inputMediaUrl: reference, prompt: "x" };
      const refusals = async (hasCortex: boolean): Promise<number> =>
        (
          await resolveChatMedia(IMAGE_GEN_ALIAS, input, noFiles, hasCortex)
        ).issues.filter(({ message }) => message.includes("has no Cortex"))
          .length;
      expect(await refusals(false), reference).toBe(1);
      expect(await refusals(true), reference).toBe(0);
    }
  });
});

describe("incognito tool permissions", () => {
  it.each([DefaultFolderId.INCOGNITO, DefaultFolderId.PUBLIC])(
    "omits Cortex tool instructions for authenticated headless runs in %s",
    async (rootFolderId) => {
      const prompt = await promptIn(rootFolderId);
      expect(prompt).toContain("private folder");
      expect(prompt).not.toContain(CORTEX_READ_ALIAS);
    },
  );

  it("lets the AI call execute-tool and media tools", async () => {
    const incognito = await permissionsIn(DefaultFolderId.INCOGNITO);
    expect(
      ExecuteToolGuards.checkToolPermission(EXECUTE_TOOL_ALIAS, incognito),
    ).toBeNull();
    expect(
      ExecuteToolGuards.checkToolPermission(IMAGE_GEN_ALIAS, incognito),
    ).toBeNull();
  });

  it("still refuses server-side-only targets and async callback modes", async () => {
    const incognito = await permissionsIn(DefaultFolderId.INCOGNITO);
    expect(
      ExecuteToolGuards.checkToolPermission(CORTEX_READ_ALIAS, incognito),
    ).toBe("denied");
    expect(
      ExecuteToolGuards.checkToolPermission("execute-task", incognito),
    ).toBe("denied");
    // Incognito history is device-local: discovery and execute-tool must not
    // reach the saved-chat media list (prod lx3yVHS6J9sOwvhq).
    expect(
      ExecuteToolGuards.checkToolPermission(THREAD_MEDIA_LIST_ALIAS, incognito),
    ).toBe("denied");
    expect(FOLDER_BLOCKED_CALLBACK_MODES[DefaultFolderId.INCOGNITO]).toEqual([
      "detach",
      "wakeUp",
    ]);
  });
});
