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

import { cortexGuideFragment } from "../../cortex/system-prompt";
import { CORTEX_READ_ALIAS } from "../../cortex/constants";
import { THREAD_MEDIA_LIST_ALIAS } from "../threads/media/constants";
import { IMAGE_GEN_ALIAS } from "../../media/image-generation/constants";
import {
  FOLDER_BLOCKED_CALLBACK_MODES,
  FOLDER_DENIED_TOOL_IDS,
} from "../config";

const incognito = {
  availableTools: null,
  deniedToolIds: new Set(FOLDER_DENIED_TOOL_IDS[DefaultFolderId.INCOGNITO]),
};

describe("incognito tool permissions", () => {
  it.each([DefaultFolderId.INCOGNITO, DefaultFolderId.PUBLIC])(
    "omits Cortex tool instructions for authenticated headless runs in %s",
    async (rootFolderId) => {
      const prompt = await cortexGuideFragment.build({
        user: {
          isPublic: false,
          id: crypto.randomUUID(),
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.CUSTOMER],
        },
        locale: "en-US",
        logger: createEndpointLogger(false, "en-US"),
        rootFolderId,
        subFolderId: null,
        skillId: null,
        isIncognito: false,
        isExposedFolder: rootFolderId === DefaultFolderId.PUBLIC,
        headless: true,
        subAgentDepth: 0,
        toolExecutionContext: rootlessToolExecutionContext(),
      });
      expect(prompt).toContain("private folder");
      expect(prompt).not.toContain(CORTEX_READ_ALIAS);
    },
  );

  it("lets the AI call execute-tool and media tools", () => {
    expect(
      ExecuteToolGuards.checkToolPermission(EXECUTE_TOOL_ALIAS, incognito),
    ).toBeNull();
    expect(
      ExecuteToolGuards.checkToolPermission(IMAGE_GEN_ALIAS, incognito),
    ).toBeNull();
  });

  it("still refuses server-side-only targets and async callback modes", () => {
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
