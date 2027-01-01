/**
 * A model asking for a tool the user's settings deny is the setting working:
 * counted, with the tool-denied result. Platform-instructed tools and other
 * callers keep the warning (prod zD8GL2JoW785_Wk1: cortex-write).
 */

import "server-only";

import { expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";

import * as accountAccess from "next-vibe/identity/auth/account-access";
import { defaultLocale } from "../../core/i18n/core/config";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { httpFailureSource } from "../../logger/security-event";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation as aiTranslation } from "../../platforms/ai/i18n";
import { CLI_BYPASS_USER_ID } from "../../platforms/cli/auth/cli-bypass-user";
import { Platform } from "../../platforms/platforms";
import { CallbackMode } from "../constants";
import { scopedTranslation } from "../i18n";
import { closestNames } from "./closest-names";
import { ExecuteToolGuards } from "./guards";
import { RouteExecuteRepository } from "./index";

const user: JwtPrivatePayloadType = {
  id: "11111111-1111-4111-8111-111111111111",
  leadId: "22222222-2222-4222-8222-222222222222",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

const DENIAL_WARNING = "[RouteExecute] execute-tool denied by permission cascade";

async function deny(
  toolName: string,
  platform: Platform,
): Promise<{ counted: boolean; warned: boolean; success: boolean | undefined }> {
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const permissions = spyOn(
    ExecuteToolGuards,
    "resolveToolPermissions",
  ).mockResolvedValue({
    availableTools: null,
    deniedToolIds: new Set([toolName]),
  });
  try {
    const blocked = await ExecuteToolGuards.preflight({
      ctx: {
        toolName,
        user,
        locale: defaultLocale,
        logger,
        t: aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
        platform,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {},
    });
    return {
      counted: info.mock.calls.some(
        ([message]) => message === OperationalOutcome.MODEL_DENIED_TOOL_REFUSED,
      ),
      warned: warn.mock.calls.some(([message]) => message === DENIAL_WARNING),
      success: blocked?.success,
    };
  } finally {
    permissions.mockRestore();
  }
}

it("counts a model asking for a tool the user's settings deny", async () => {
  expect(await deny("cortex-write", Platform.AI)).toEqual({
    counted: true,
    warned: false,
    success: false,
  });
});

it("keeps the warning for platform-instructed tools and non-AI callers", async () => {
  expect(await deny("rename-thread", Platform.AI)).toEqual({
    counted: false,
    warned: true,
    success: false,
  });
  expect(await deny("cortex-write", Platform.CLI)).toEqual({
    counted: false,
    warned: true,
    success: false,
  });
});

it("names the skill whose whitelist missed, so a later skill does not repeat the refusal (T-146)", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  spyOn(logger, "warn").mockImplementation(() => undefined);
  const permissions = spyOn(
    ExecuteToolGuards,
    "resolveToolPermissions",
  ).mockResolvedValue({
    availableTools: [{ toolId: "web-search", requiresConfirmation: false }],
    deniedToolIds: new Set(),
  });
  try {
    const toolExecutionContext = {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      skillId: "uncensored-coder__deepseek",
    };
    const blocked = await ExecuteToolGuards.preflight({
      ctx: {
        toolName: "run_code",
        user,
        locale: defaultLocale,
        logger,
        t: aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext,
        platform: Platform.AI,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {},
    });
    expect(blocked?.success).toBe(false);
    expect(blocked && !blocked.success ? blocked.message : "").toBe(
      aiTranslation
        .scopedT(defaultLocale)
        .t("executeTool.post.errors.toolNotInSkill.title", {
          toolName: "run_code",
          skill: "uncensored-coder",
          tools: "web-search",
        }),
    );
  } finally {
    permissions.mockRestore();
  }
});

it("names the saved slot when its own list refused, not the skill (T-251)", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const permissions = spyOn(
    ExecuteToolGuards,
    "resolveToolPermissions",
  ).mockResolvedValue({
    availableTools: [{ toolId: "web-search", requiresConfirmation: false }],
    availableToolsSource: "favorite",
    deniedToolIds: new Set(),
  });
  try {
    const toolExecutionContext = {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      skillId: "uncensored-coder__deepseek",
    };
    const blocked = await ExecuteToolGuards.preflight({
      ctx: {
        toolName: "run_code",
        user,
        locale: defaultLocale,
        logger,
        t: aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext,
        platform: Platform.AI,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {},
    });
    expect(blocked?.success).toBe(false);
    expect(blocked && !blocked.success ? blocked.message : "").toBe(
      aiTranslation
        .scopedT(defaultLocale)
        .t("executeTool.post.errors.toolNotInSlot.title", {
          toolName: "run_code",
          skill: "uncensored-coder",
          tools: "web-search",
        }),
    );
    const receipt = warn.mock.calls.find(
      ([message]) => message === DENIAL_WARNING,
    )?.[1];
    expect(receipt).toMatchObject({
      occurrenceEvidence: {
        targetAlias: "run_code",
        reason: "not_in_whitelist",
        whitelistSource: "favorite",
        whitelistSize: 1,
        folderDeniesTarget: false,
        callerPlatform: Platform.AI,
      },
    });
    if (
      receipt &&
      typeof receipt === "object" &&
      "occurrenceEvidence" in receipt
    ) {
      expect(JSON.stringify(receipt.occurrenceEvidence)).not.toContain(
        toolExecutionContext.skillId,
      );
    }
  } finally {
    permissions.mockRestore();
  }
});

it("answers an invented name with the tools there are, not with a setting to change", async () => {
  // Prod dYTyrABe: `run_code" type="string"` was "not in the list, the user
  // can turn it on"; n3PyH9A2: nine shell names in a row, run_code at hand.
  const logger = createEndpointLogger(false, defaultLocale);
  spyOn(logger, "warn").mockImplementation(() => undefined);
  // The fixture account has no users row, which reads as a revoked session.
  const suspended = spyOn(
    accountAccess,
    "isAgentAccessSuspended",
  ).mockResolvedValue(false);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const toolExecutionContext = makeHeadlessContext(undefined, undefined, "UTC");
  for (const availableTools of [
    [
      { toolId: "web-search", requiresConfirmation: false },
      { toolId: "run_code", requiresConfirmation: false },
    ],
    null,
  ]) {
    const permissions = spyOn(
      ExecuteToolGuards,
      "resolveToolPermissions",
    ).mockResolvedValue({ availableTools, deniedToolIds: new Set() });
    try {
      const result = await RouteExecuteRepository.execute(
        {
          toolName: "bash",
          input: { command: "ls" },
          callbackMode: CallbackMode.WAIT,
        },
        user,
        defaultLocale,
        logger,
        aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext,
        Platform.AI,
      );
      expect(result.success).toBe(false);
      if (result.success) {
        break;
      }
      expect(result.message).toContain("no tool named");
      expect(result.errorType.errorCode).toBe(400);
      expect(result.message).toContain("run_code");
      expect(result.message).not.toContain("Save & Use");
      if (availableTools) {
        expect(result.message).toBe(
          t("errors.toolCatalogMissWithAvailableTools", {
            toolName: "bash",
            tools: "run_code, web-search",
          }),
        );
      }
    } finally {
      permissions.mockRestore();
    }
  }
  suspended.mockRestore();
});

it("does not suggest discovery when the only callable tool is the dispatcher", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { message, closestTools } = await ExecuteToolGuards.unknownToolMessage({
    toolName: "debug-empty",
    permissions: {
      availableTools: [{ toolId: "execute-tool", requiresConfirmation: false }],
      deniedToolIds: new Set(),
    },
    rootFolderId: DefaultFolderId.BACKGROUND,
    user,
    locale: defaultLocale,
  });
  expect(message).toBe(
    t("errors.toolCatalogMissWithoutDiscovery", { toolName: "debug-empty" }),
  );
  expect(closestTools).toEqual([]);
});

it("names the run-level list and its tool ids in the refusal row", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const permissions = spyOn(
    ExecuteToolGuards,
    "resolveToolPermissions",
  ).mockResolvedValue({
    availableTools: [
      { toolId: "web-search", requiresConfirmation: false },
      { toolId: "cortex-read", requiresConfirmation: false },
    ],
    deniedToolIds: new Set(),
    availableToolsSource: "run",
  });
  try {
    const blocked = await ExecuteToolGuards.preflight({
      ctx: {
        toolName: "cortex-list",
        user,
        locale: defaultLocale,
        logger,
        t: aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext: {
          ...makeHeadlessContext(undefined, undefined, "UTC"),
          skillId: "thea",
        },
        platform: Platform.AI,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {},
    });
    expect(blocked && !blocked.success ? blocked.message : "").toBe(
      aiTranslation
        .scopedT(defaultLocale)
        .t("executeTool.post.errors.toolNotInRun.title", {
          toolName: "cortex-list",
          tools: "cortex-read, web-search",
        }),
    );
    const row = warn.mock.calls.find(([message]) => message === DENIAL_WARNING);
    expect(row?.[1]).toMatchObject({
      whitelistSource: "run",
      allowedToolIds: ["web-search", "cortex-read"],
    });
  } finally {
    permissions.mockRestore();
  }
});

it("resolves the list source: run override, then skill", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const base = {
    favoriteId: undefined,
    skillId: "research-agent",
    user,
    rootFolderId: DefaultFolderId.BACKGROUND,
    logger,
    applyAiPreferences: false,
  };
  const run = await ExecuteToolGuards.resolveToolPermissions({
    ...base,
    availableToolsOverride: [
      { toolId: "web-search", requiresConfirmation: false },
    ],
  });
  expect(run.availableToolsSource).toBe("run");
  const skill = await ExecuteToolGuards.resolveToolPermissions(base);
  expect(skill.availableToolsSource).toBe("skill");
});

it("never calls a tool callable for a role the tool does not allow", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const permissions = spyOn(
    ExecuteToolGuards,
    "resolveToolPermissions",
  ).mockResolvedValue({ availableTools: null, deniedToolIds: new Set() });
  const toolExecutionContext = makeHeadlessContext(undefined, undefined, "UTC");
  try {
    // run_code allows customers and admins only (prod 2026-12-19 sBcS8kYM).
    expect(
      await ExecuteToolGuards.isToolCallable({
        toolName: "run_code",
        toolExecutionContext,
        user,
        logger,
      }),
    ).toBe(true);
    expect(
      await ExecuteToolGuards.isToolCallable({
        toolName: "run_code",
        toolExecutionContext,
        user: {
          isPublic: true,
          leadId: "44444444-4444-4444-8444-444444444444",
          roles: [],
        },
        logger,
      }),
    ).toBe(false);
  } finally {
    permissions.mockRestore();
  }
});

it("attaches route failure source denialCode and evidence to permission-cascade 403s", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  spyOn(logger, "info").mockImplementation(() => undefined);
  spyOn(logger, "warn").mockImplementation(() => undefined);

  const deniedPerms = spyOn(
    ExecuteToolGuards,
    "resolveToolPermissions",
  ).mockResolvedValue({
    availableTools: null,
    deniedToolIds: new Set(["cortex-read"]),
  });
  try {
    const denied = await ExecuteToolGuards.preflight({
      ctx: {
        toolName: "cortex-read",
        user,
        locale: defaultLocale,
        logger,
        t: aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext: {
          ...makeHeadlessContext(undefined, undefined, "UTC"),
          rootFolderId: DefaultFolderId.INCOGNITO,
        },
        platform: Platform.AI,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {},
    });
    expect(denied?.success).toBe(false);
    expect(denied && !denied.success ? httpFailureSource(denied) : null).toEqual({
      stage: "endpoint-access",
      denialCode: "tool-permission-denied",
      evidence: {
        canonicalToolName: "cortex-read",
        reason: "denied",
        rootFolderId: DefaultFolderId.INCOGNITO,
        folderDeniesTarget: true,
        isPublic: false,
        headless: true,
        hasFavorite: false,
        hasSkill: false,
        skillId: null,
        whitelistSource: null,
        whitelistSize: null,
      },
    });
  } finally {
    deniedPerms.mockRestore();
  }

  const whitelistPerms = spyOn(
    ExecuteToolGuards,
    "resolveToolPermissions",
  ).mockResolvedValue({
    availableTools: [{ toolId: "web-search", requiresConfirmation: false }],
    deniedToolIds: new Set(),
    availableToolsSource: "skill",
  });
  try {
    const notInWhitelist = await ExecuteToolGuards.preflight({
      ctx: {
        toolName: "cortex-tree",
        user,
        locale: defaultLocale,
        logger,
        t: aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext: {
          ...makeHeadlessContext(undefined, undefined, "UTC"),
          skillId: "research-agent",
        },
        platform: Platform.AI,
      },
      callbackMode: null,
      instanceId: undefined,
      input: {},
    });
    expect(notInWhitelist?.success).toBe(false);
    expect(
      notInWhitelist && !notInWhitelist.success
        ? httpFailureSource(notInWhitelist)
        : null,
    ).toMatchObject({
      stage: "endpoint-access",
      denialCode: "tool-not-in-whitelist",
      evidence: {
        canonicalToolName: "cortex-tree",
        reason: "not_in_whitelist",
        skillId: "research-agent",
        whitelistSource: "skill",
        whitelistSize: 1,
      },
    });
  } finally {
    whitelistPerms.mockRestore();
  }
});

it("attaches structured denialCode and evidence when privateFileFields blocks remote or async dispatch", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const blocked = await RouteExecuteRepository.execute(
    {
      toolName: "mail-read-attachment",
      input: {},
      callbackMode: CallbackMode.DETACH,
    },
    {
      ...user,
      id: CLI_BYPASS_USER_ID,
      roles: [UserPermissionRole.ADMIN],
    },
    defaultLocale,
    logger,
    aiTranslation.scopedT(defaultLocale).t,
    {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      remoteInbound: true,
    },
    Platform.MCP,
  );
  expect(blocked.success).toBe(false);
  expect(blocked.success ? null : httpFailureSource(blocked)).toMatchObject({
    stage: "endpoint-access",
    denialCode: "tool-private-file-fields-blocked",
    evidence: {
      toolName: "mail-read-attachment",
      platform: Platform.MCP,
      callbackMode: CallbackMode.DETACH,
      remoteInbound: true,
    },
  });
});

it("lists what the skill can use when a model repeats a tool of the chat's former skill", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  spyOn(logger, "warn").mockImplementation(() => undefined);
  const blocked = await ExecuteToolGuards.preflight({
    ctx: {
      toolName: "ai-run",
      user,
      locale: defaultLocale,
      logger,
      t: aiTranslation.scopedT(defaultLocale).t,
      toolExecutionContext: {
        ...makeHeadlessContext(undefined, undefined, "UTC"),
        skillId: "contract-reviewer",
      },
      platform: Platform.AI,
    },
    callbackMode: null,
    instanceId: undefined,
    input: {},
  });
  const message = blocked && !blocked.success ? blocked.message : "";
  expect(message).toStartWith("ai-run is not in the tool list");
  const listed = /can use: ([^.]*)\./.exec(message)?.[1]?.split(", ") ?? [];
  expect(listed).toContain("web-search");
  expect(listed).not.toContain("ai-run");
});

it("does not list a tool the user's role may not call", async () => {
  expect(
    (await ExecuteToolGuards.callableToolNames({
      requested: "bash",
      permissions: {
        availableTools: [
          { toolId: "web-search", requiresConfirmation: false },
          { toolId: "sql", requiresConfirmation: false },
          { toolId: "cortex-read", requiresConfirmation: false },
        ],
        deniedToolIds: new Set(["cortex-read"]),
      },
      rootFolderId: DefaultFolderId.PRIVATE,
      user,
      locale: defaultLocale,
    })).names,
  ).toEqual(["web-search"]);
});

it("names the closest tools first and stops at a readable number", async () => {
  const { names } = await ExecuteToolGuards.callableToolNames({
    requested: "generate_picture",
    permissions: { availableTools: null, deniedToolIds: new Set() },
    rootFolderId: DefaultFolderId.PRIVATE,
    user,
    locale: defaultLocale,
  });
  expect(names[0]).toStartWith("generate");
  expect(names).toContain("run_code");
  expect(names.length).toBeLessThanOrEqual(21);
  expect(closestNames("fetch_page", ["web-search", "fetch-url"])).toEqual([
    "fetch-url",
  ]);
});

it("finds tools by what they do when no name says it", async () => {
  const { closest } = await ExecuteToolGuards.callableToolNames({
    requested: "list-files",
    permissions: { availableTools: null, deniedToolIds: new Set() },
    rootFolderId: DefaultFolderId.PRIVATE,
    user,
    locale: defaultLocale,
  });
  expect(closest.slice(0, 5)).toContain("cortex-list");
  expect(closest.slice(0, 5)).toContain("thread-media-list");
});

it("lets the subject of a guessed name decide, not its common words", () => {
  const names = closestNames("tickets-list", [
    "assets-list",
    "companies-list",
    "invoices-list",
    "vendors-list",
    "projects-list",
    "support-tickets",
    "support-tickets-admin",
  ]);
  expect(names.slice(0, 2)).toEqual([
    "support-tickets",
    "support-tickets-admin",
  ]);
});
