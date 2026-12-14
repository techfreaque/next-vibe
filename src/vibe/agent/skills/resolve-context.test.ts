import { describe, expect, it } from "bun:test";
import { getPreferredName } from "next-vibe/core/core-utils/path";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { THREAD_RENAME_ALIAS } from "../chat/threads/rename/constants";
import { resolveAgentContext } from "./resolve-context";

const publicUser = {
  isPublic: true as const,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};

const emptySkillFavoriteContext = {
  favorite: null,
  skill: null,
  customSkill: null,
};

describe("resolveAgentContext housekeeping tools", () => {
  it("keeps rename-thread, tool-help, and await-task callable through a skill's availableTools whitelist", async () => {
    const result = await resolveAgentContext({
      skillId: "research-agent",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger: createEndpointLogger(false, defaultLocale),
    });
    expect(result.availableTools).not.toBeNull();
    expect(
      result.availableTools?.some((t) => t.toolId === THREAD_RENAME_ALIAS),
    ).toBe(true);
    expect(
      result.availableTools?.some((t) => t.toolId === TOOL_HELP_ALIAS),
    ).toBe(true);
    expect(
      result.availableTools?.some((t) => t.toolId === AWAIT_TASK_ALIAS),
    ).toBe(true);
  });
});

describe("resolveAgentContext request overrides (ai-run)", () => {
  const logger = createEndpointLogger(false, defaultLocale);

  it("restricts availableTools and avoids leaking wider skill pins when only availableToolsOverride is set", async () => {
    const result = await resolveAgentContext({
      skillId: "thea-mama",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.BACKGROUND,
      logger,
      availableToolsOverride: [
        { toolId: "web-search", requiresConfirmation: false },
      ],
      pinnedToolsOverride: null,
    });

    expect(result.pinnedTools).toEqual([
      { toolId: "web-search", requiresConfirmation: false },
    ]);
    expect(result.availableTools?.map((t) => getPreferredName(t.toolId))).toEqual(
      ["web-search", THREAD_RENAME_ALIAS, TOOL_HELP_ALIAS, AWAIT_TASK_ALIAS],
    );
  });

  it("keeps empty availableToolsOverride truly empty with no housekeeping tools", async () => {
    const result = await resolveAgentContext({
      skillId: "thea-mama",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.BACKGROUND,
      logger,
      availableToolsOverride: [],
      pinnedToolsOverride: null,
    });

    expect(result.pinnedTools).toEqual([]);
    expect(result.availableTools).toEqual([]);
  });

  it("always loads and allows pinnedToolsOverride even when availableToolsOverride is empty", async () => {
    const result = await resolveAgentContext({
      skillId: "thea-mama",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.INCOGNITO,
      logger,
      availableToolsOverride: [],
      pinnedToolsOverride: [
        { toolId: "web-search", requiresConfirmation: false },
      ],
    });

    expect(result.pinnedTools).toEqual([
      { toolId: "web-search", requiresConfirmation: false },
    ]);
    expect(result.availableTools).toEqual([
      { toolId: "web-search", requiresConfirmation: false },
      { toolId: THREAD_RENAME_ALIAS, requiresConfirmation: false },
      { toolId: TOOL_HELP_ALIAS, requiresConfirmation: false },
    ]);
  });

  it("loads only pinnedToolsOverride while restricting callable tools to availableToolsOverride union pinnedToolsOverride", async () => {
    const subset = await resolveAgentContext({
      skillId: "thea-mama",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.INCOGNITO,
      logger,
      availableToolsOverride: [
        { toolId: "web-search", requiresConfirmation: false },
        { toolId: "fetch-url", requiresConfirmation: false },
      ],
      pinnedToolsOverride: [
        { toolId: "web-search", requiresConfirmation: false },
      ],
    });

    expect(subset.pinnedTools).toEqual([
      { toolId: "web-search", requiresConfirmation: false },
    ]);
    expect(subset.availableTools?.map((t) => getPreferredName(t.toolId))).toEqual(
      ["web-search", "fetch-url-content", THREAD_RENAME_ALIAS, TOOL_HELP_ALIAS],
    );

    const disjoint = await resolveAgentContext({
      skillId: "thea-mama",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.INCOGNITO,
      logger,
      availableToolsOverride: [
        { toolId: "web-search", requiresConfirmation: false },
      ],
      pinnedToolsOverride: [
        { toolId: "fetch-url", requiresConfirmation: true },
      ],
    });

    expect(disjoint.pinnedTools).toEqual([
      { toolId: "fetch-url", requiresConfirmation: true },
    ]);
    expect(
      disjoint.availableTools?.map((t) => ({
        toolId: getPreferredName(t.toolId),
        requiresConfirmation: t.requiresConfirmation,
      })),
    ).toEqual([
      { toolId: "web-search", requiresConfirmation: false },
      { toolId: "fetch-url-content", requiresConfirmation: true },
      { toolId: THREAD_RENAME_ALIAS, requiresConfirmation: false },
      { toolId: TOOL_HELP_ALIAS, requiresConfirmation: false },
    ]);
  });

  it("keeps unrestricted availableTools null when only pinnedToolsOverride is passed with no skill restriction", async () => {
    const result = await resolveAgentContext({
      skillId: null,
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.INCOGNITO,
      logger,
      availableToolsOverride: null,
      pinnedToolsOverride: [
        { toolId: "web-search", requiresConfirmation: false },
      ],
    });

    expect(result.pinnedTools).toEqual([
      { toolId: "web-search", requiresConfirmation: false },
    ]);
    expect(result.availableTools).toBeNull();
  });

  it("unions pinnedToolsOverride into a skill's restricted availableTools and preserves requiresConfirmation across aliases", async () => {
    const result = await resolveAgentContext({
      skillId: "research-agent",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.INCOGNITO,
      logger,
      availableToolsOverride: [
        { toolId: "vibe_agent_web-search_GET", requiresConfirmation: false },
      ],
      pinnedToolsOverride: [
        { toolId: "web-search", requiresConfirmation: true },
      ],
    });

    expect(result.availableTools).toEqual([
      { toolId: "vibe_agent_web-search_GET", requiresConfirmation: true },
      { toolId: THREAD_RENAME_ALIAS, requiresConfirmation: false },
      { toolId: TOOL_HELP_ALIAS, requiresConfirmation: false },
    ]);
  });

  it("unions pinnedToolsOverride into a skill's restricted availableTools when availableToolsOverride is omitted", async () => {
    const result = await resolveAgentContext({
      skillId: "research-agent",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger,
      availableToolsOverride: null,
      pinnedToolsOverride: [
        { toolId: "ai-run", requiresConfirmation: false },
      ],
    });

    expect(result.pinnedTools).toEqual([
      { toolId: "ai-run", requiresConfirmation: false },
    ]);
    const allowedIds = result.availableTools?.map((t) =>
      getPreferredName(t.toolId),
    );
    expect(allowedIds).toContain("ai-run");
    expect(allowedIds).toContain("web-search");
    expect(allowedIds).toContain(THREAD_RENAME_ALIAS);
  });
});
