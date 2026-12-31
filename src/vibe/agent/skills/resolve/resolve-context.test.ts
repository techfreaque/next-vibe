import { describe, expect, it } from "bun:test";
import { getPreferredName } from "next-vibe/core/core-utils/path";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { ExecuteToolGuards } from "next-vibe/execute-tool/repository/guards";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { CONTACT_FORM_ALIAS } from "@/contact/constants";

import { THREAD_RENAME_ALIAS } from "../../chat/threads/rename/constants";
import { MODEL_LIST_ALIAS } from "../../models/list/constants";
import { workspaceTools } from "../default-skills/_shared/workspace-tools";
import { buildFavoriteConfig } from "../favorites/repository";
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

describe("resolveAgentContext contact-form on every skill (T-146)", () => {
  const logger = createEndpointLogger(false, defaultLocale);

  it("inherits tool permissions and confirmation settings for Uncensored Coder", async () => {
    const params = {
      skillId: "uncensored-coder",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger,
    };
    const inherited = await resolveAgentContext(params);
    expect(inherited.availableTools).toBeNull();
    const toolExecutionContext = {
      ...rootlessToolExecutionContext(),
      headless: false,
    };
    for (const { toolId, requiresConfirmation } of [
      { toolId: CONTACT_FORM_ALIAS, requiresConfirmation: true },
      ...workspaceTools("organize"),
    ]) {
      expect(ExecuteToolGuards.checkToolPermission(toolId, inherited)).toBeNull();
      expect(
        await ExecuteToolGuards.isConfirmationRequired({
          toolName: toolId,
          data: {},
          input: {},
          user: publicUser,
          locale: defaultLocale,
          platform: Platform.AI,
          toolExecutionContext,
          logger,
        }),
      ).toBe(requiresConfirmation);
    }

    const favorite = buildFavoriteConfig({
      id: "00000000-0000-4000-8000-0000000000f3",
      skillId: params.skillId,
      deniedTools: [{ toolId: CONTACT_FORM_ALIAS, requiresConfirmation: false }],
    });
    const denied = await resolveAgentContext({
      ...params,
      favoriteConfig: favorite,
      skillFavoriteContext: { ...emptySkillFavoriteContext, favorite },
    });
    expect(denied.availableTools).toBeNull();
    expect(
      ExecuteToolGuards.checkToolPermission(CONTACT_FORM_ALIAS, denied),
    ).toBe("denied");
  });

  it("adds contact-form behind confirmation to a skill whose whitelist leaves it out", async () => {
    const result = await resolveAgentContext({
      skillId: "research-agent",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger,
    });
    expect(result.availableTools).not.toBeNull();
    expect(
      result.availableTools?.find(
        (t) => getPreferredName(t.toolId) === CONTACT_FORM_ALIAS,
      ),
    ).toEqual({ toolId: CONTACT_FORM_ALIAS, requiresConfirmation: true });
  });

  it("keeps contact-form out when the favorite denies it", async () => {
    const favorite = buildFavoriteConfig({
      id: "00000000-0000-4000-8000-0000000000f1",
      skillId: "research-agent",
      deniedTools: [{ toolId: CONTACT_FORM_ALIAS, requiresConfirmation: false }],
    });
    const result = await resolveAgentContext({
      skillId: "research-agent",
      favoriteConfig: favorite,
      skillFavoriteContext: { favorite, skill: null, customSkill: null },
      user: publicUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger,
    });
    expect(result.deniedToolIds.has(CONTACT_FORM_ALIAS)).toBe(true);
    expect(
      result.availableTools?.some(
        (t) => getPreferredName(t.toolId) === CONTACT_FORM_ALIAS,
      ),
    ).toBe(false);
  });

  it("leaves a caller's explicit availableToolsOverride without contact-form", async () => {
    const result = await resolveAgentContext({
      skillId: "uncensored-coder",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger,
      availableToolsOverride: [
        { toolId: "web-search", requiresConfirmation: false },
      ],
    });
    expect(
      result.availableTools?.some(
        (t) => getPreferredName(t.toolId) === CONTACT_FORM_ALIAS,
      ),
    ).toBe(false);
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

describe("resolveAgentContext media model lookup (models tool)", () => {
  const logger = createEndpointLogger(false, defaultLocale);

  it("adds models when a restricted skill whitelist includes a media tool like generate_image", async () => {
    const result = await resolveAgentContext({
      skillId: "uncensored-agent__kimi",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger,
    });
    expect(result.availableTools).not.toBeNull();
    expect(
      result.availableTools?.find(
        (t) => getPreferredName(t.toolId) === MODEL_LIST_ALIAS,
      ),
    ).toEqual({ toolId: MODEL_LIST_ALIAS, requiresConfirmation: false });
  });

  it("does not add models to a restricted skill without media tools", async () => {
    const result = await resolveAgentContext({
      skillId: "research-agent",
      skillFavoriteContext: emptySkillFavoriteContext,
      user: publicUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger,
    });
    expect(
      result.availableTools?.some(
        (t) => getPreferredName(t.toolId) === MODEL_LIST_ALIAS,
      ),
    ).toBe(false);
  });

  it("respects an explicit deny on models even when generate_image is allowed", async () => {
    const favorite = buildFavoriteConfig({
      id: "00000000-0000-4000-8000-0000000000f2",
      skillId: "game-master",
      deniedTools: [{ toolId: MODEL_LIST_ALIAS, requiresConfirmation: false }],
    });
    const result = await resolveAgentContext({
      skillId: "game-master",
      favoriteConfig: favorite,
      skillFavoriteContext: { favorite, skill: null, customSkill: null },
      user: publicUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger,
    });
    expect(result.deniedToolIds.has(MODEL_LIST_ALIAS)).toBe(true);
    expect(
      result.availableTools?.some(
        (t) => getPreferredName(t.toolId) === MODEL_LIST_ALIAS,
      ),
    ).toBe(false);
  });
});

describe("resolveAgentContext saved tool lists", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const entry = (
    toolId: string,
  ): { toolId: string; requiresConfirmation: boolean } => ({
    toolId,
    requiresConfirmation: false,
  });
  const resolve = (
    slot: Parameters<typeof buildFavoriteConfig>[0] | null,
  ): ReturnType<typeof resolveAgentContext> => {
    const favorite = slot && buildFavoriteConfig(slot);
    return resolveAgentContext({
      skillId: "research-agent",
      favoriteConfig: favorite,
      skillFavoriteContext: { favorite, skill: null, customSkill: null },
      user: publicUser,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger,
    });
  };
  const slot = {
    id: "00000000-0000-4000-8000-0000000000f2",
    skillId: "research-agent",
  };

  it("maps a renamed tool, drops a dead one and counts a tool once", async () => {
    const { cascadeBase, pinnedTools } = await resolve({
      ...slot,
      availableTools: [
        entry("fetch-url"),
        { toolId: "fetch-url-content", requiresConfirmation: true },
        entry("agent_chat_public-feed_GET"),
        entry("no-such-tool"),
        entry("hermes__health"),
      ],
      pinnedTools: [entry("no-such-tool")],
    });
    expect(cascadeBase).toEqual([
      { toolId: "fetch-url-content", requiresConfirmation: true },
      entry("forum-threads"),
      entry("hermes__health"),
    ]);
    expect(pinnedTools).toEqual([]);
  });

  it("gives a tool the slot turned on and keeps one it turned off away", async () => {
    const own = await resolve(null);
    const names = own.availableTools?.map(({ toolId }) => toolId) ?? [];
    expect(names).toContain("web-search");
    expect(names).not.toContain("generate_image");
    const changed = await resolve({
      ...slot,
      availableTools: [entry("generate_image")],
      pinnedTools: [],
    });
    const after = changed.availableTools?.map(({ toolId }) => toolId) ?? [];
    expect(after).toContain("generate_image");
    expect(after).not.toContain("web-search");
  });

  it("denies a tool saved under its old name", async () => {
    const { deniedToolIds } = await resolve({
      ...slot,
      deniedTools: [entry("fetch-url")],
    });
    expect(deniedToolIds.has("fetch-url-content")).toBe(true);
  });

  it("keeps the platform's own tools when every saved tool is gone", async () => {
    const { availableTools } = await resolve({
      ...slot,
      availableTools: [entry("no-such-tool")],
      pinnedTools: [],
    });
    expect(availableTools?.map(({ toolId }) => toolId)).toContain(
      TOOL_HELP_ALIAS,
    );
  });
});
