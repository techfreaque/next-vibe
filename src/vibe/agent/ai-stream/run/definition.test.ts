import { describe, expect, it, mock, spyOn } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { createGenericHandler } from "next-vibe/core/route/handler";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import * as dispatch from "next-vibe/execute-tool/repository/run-endpoint-by-name";
import {
  UserPermissionRole,
  type UserPermissionRoleValue,
} from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { generateInputSchema } from "next-vibe/platforms/ai/tool-input-schema";
import { toolInputToJsonSchema } from "next-vibe/platforms/ai/tool-json-schema";
import { Platform } from "next-vibe/platforms/platforms";
import { generateRoleFilteredRequestSchema } from "next-vibe/unified-ui/_shared/utils";
import { z } from "zod";

import { DEFAULT_SKILLS } from "../../skills/config";
import { ChatModelId } from "../models";
import { AbortReason, StreamAbortError } from "../repository/run-state/constants";
import { scopedTranslation } from "../stream/i18n";
import { hasAiRunModelSource } from "./constants";
import endpoints from "./definition";
import { subscriptionModels } from "./subscription";

describe("ai-run model source", () => {
  const { POST } = endpoints;

  it("every example still names a model source once model is hidden from AI callers (prod 12-19 8RB0OdA0)", () => {
    for (const [name, example] of Object.entries(POST.examples.requests)) {
      const { model: _hidden, ...aiVisible } = example;
      expect({ name, ok: hasAiRunModelSource(aiVisible) }).toEqual({
        name,
        ok: true,
      });
    }
  });

  it("names only skills and variants that exist in its examples and field help (prod e4eJgdEvZ5PhXoQl)", () => {
    const known = new Set(
      DEFAULT_SKILLS.flatMap(({ id, variants }) => [
        id,
        ...variants.map((variant) => `${id}__${variant.id}`),
      ]),
    );
    const named = Object.values(POST.examples.requests).flatMap((example) =>
      "skill" in example && example.skill ? [example.skill] : [],
    );
    for (const locale of ["en-GLOBAL", "de-DE", "es-ES", "it-IT"] as const) {
      const help = scopedTranslation
        .scopedT(locale)
        .t("run.post.fields.skill.description");
      named.push(...help.matchAll(/'\s*(thea[\w-]*)'/g).map(([, id]) => id ?? ""));
    }
    expect(named.length).toBeGreaterThan(10);
    expect(named.filter((id) => !known.has(id))).toEqual([]);
  });

  it("rejects a prompt with no source before dispatch, including calls with pre-calls", () => {
    for (const schema of [POST.requestSchema, POST.formSchema]) {
      for (const input of [
        { prompt: "fixture" },
        {
          prompt: "fixture",
          skill: "",
          favoriteId: "  ",
          preCalls: [{ routeId: "fixture", args: {} }],
        },
      ]) {
        const result = schema.safeParse(input);
        expect(result.error?.issues).toContainEqual(
          expect.objectContaining({
            path: ["skill"],
            message: "headless.errors.missingModelOrSkill",
          }),
        );
      }
    }
  });

  it("applies the definition refinement after model is filtered on MCP", async () => {
    const handler = mock(async () => success({}));
    const run = createGenericHandler<CreateApiEndpointAny>({
      endpoint: POST,
      handler,
    });
    const result = await run({
      data: POST.requestSchema.parse({
        model: ChatModelId["CLAUDE_HAIKU_4_5"],
        prompt: "Write a 3-sentence summary.",
      }),
      urlPathParams: {},
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      locale: "en-US",
      logger: createEndpointLogger(false, "en-US"),
      platform: Platform.MCP,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(handler).not.toHaveBeenCalled();
  });

  it("rejects direct dispatch before executing pre-calls", async () => {
    const { HeadlessRun } = await import("./headless-run");
    const logger = createEndpointLogger(false, "en-US");
    const warning = spyOn(logger, "warn").mockImplementation(() => undefined);
    const execute = spyOn(dispatch, "runEndpointByName");
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await HeadlessRun.runAndWait({
        data: {
          prompt: "fixture",
          favoriteId: undefined,
          skill: undefined,
          preCalls: [{ routeId: "fixture", args: {} }],
          rootFolderId: DefaultFolderId.INCOGNITO,
          excludeMemories: true,
          appendThreadId: undefined,
          subFolderId: undefined,
        },
        user: {
          isPublic: false,
          id: crypto.randomUUID(),
          leadId: crypto.randomUUID(),
          roles: [],
        },
        locale: "en-US",
        t,
        logger,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      });
      expect(result).toMatchObject({
        success: false,
        message: t("headless.errors.missingModelOrSkill"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
      expect(execute).not.toHaveBeenCalled();
      expect(warning).toHaveBeenCalledWith(
        "[AiStreamRun] Missing model, favorite or skill",
        expect.objectContaining({ preCallCount: 1, isPublic: false }),
      );
    } finally {
      execute.mockRestore();
      warning.mockRestore();
    }
  });

  it("accepts auto as a run model without adding it to the chat model registry", () => {
    for (const schema of [POST.requestSchema, POST.formSchema]) {
      expect(schema.safeParse({ model: "auto", prompt: "fixture" }).success).toBe(true);
    }
    expect(Object.values(ChatModelId).some((id) => String(id) === "auto")).toBe(false);
  });

  it("denies auto to a non-admin before it can execute a pre-call or read quota", async () => {
    const { HeadlessRun } = await import("./headless-run");
    const { t } = scopedTranslation.scopedT("en-US");
    const execute = spyOn(dispatch, "runEndpointByName");
    try {
      const result = await HeadlessRun.runAndWait({
        data: POST.requestSchema.parse({
          model: "auto",
          prompt: "fixture",
          preCalls: [{ routeId: "fixture", args: {} }],
        }),
        user: { isPublic: false, id: crypto.randomUUID(), leadId: crypto.randomUUID(), roles: [] },
        locale: "en-US",
        t,
        logger: createEndpointLogger(false, "en-US"),
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      });
      expect(result).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
      expect(execute).not.toHaveBeenCalled();
    } finally {
      execute.mockRestore();
    }
  });

  it("accepts explicit models, skills, favorites and existing precedence combinations", () => {
    for (const schema of [POST.requestSchema, POST.formSchema]) {
      for (const input of [
        POST.examples.requests.simple,
        POST.examples.requests.withSkill,
        POST.examples.requests.withFavorite,
        { ...POST.examples.requests.withFavorite, skill: "thea-dreamer" },
      ]) {
        expect(schema.safeParse(input).success).toBe(true);
      }
    }
  });
});

describe("ai-run model named by an agent", () => {
  const { POST } = endpoints;
  const requestSchema = (
    role: typeof UserPermissionRoleValue,
    platform: Platform,
  ) =>
    generateRoleFilteredRequestSchema(
      POST.fields,
      [role],
      platform,
      POST.requestSchema,
    );
  const modelOf = (
    role: typeof UserPermissionRoleValue,
    platform: Platform,
    model: string,
  ) =>
    z
      .object({ model: z.string().optional() })
      .safeParse(
        requestSchema(role, platform).safeParse({
          model,
          skill: "thea",
          prompt: "fixture",
        }).data,
      ).data?.model;
  const { ADMIN, CUSTOMER, PUBLIC } = UserPermissionRole;

  it("offers admins every subscription model and no other", () => {
    const offered = toolInputToJsonSchema(generateInputSchema(POST, [ADMIN]))
      .properties?.["model"];
    expect(offered).toMatchObject({
      enum: subscriptionModels().map(({ id }) => id),
    });
    for (const platform of [Platform.AI, Platform.MCP]) {
      expect(modelOf(ADMIN, platform, ChatModelId.NATIVE_CODEX_SOL)).toBe(
        ChatModelId.NATIVE_CODEX_SOL,
      );
      for (const paid of [ChatModelId.CLAUDE_HAIKU_4_5, "gpt-6.2-sol", "auto"]) {
        expect(
          requestSchema(ADMIN, platform).safeParse({
            model: paid,
            skill: "thea",
            prompt: "fixture",
          }).error?.issues,
        ).toEqual([expect.objectContaining({ path: ["model"] })]);
      }
    }
  });

  it("shows nobody else the field, nor a task or another instance", () => {
    for (const [role, platform] of [
      [CUSTOMER, Platform.AI],
      [CUSTOMER, Platform.MCP],
      [PUBLIC, Platform.AI],
      [PUBLIC, Platform.MCP],
      [ADMIN, Platform.CRON],
      [ADMIN, Platform.REMOTE_SKILL],
    ] as const) {
      expect(
        modelOf(role, platform, ChatModelId.NATIVE_CODEX_SOL),
      ).toBeUndefined();
    }
    for (const role of [CUSTOMER, PUBLIC]) {
      expect(generateInputSchema(POST, [role]).shape).not.toHaveProperty(
        "model",
      );
    }
  });

  it("lets the composer and the terminal send every model", () => {
    for (const platform of [
      Platform.NEXT_PAGE,
      Platform.NEXT_API,
      Platform.CLI,
    ]) {
      for (const model of [...Object.values(ChatModelId), "auto"]) {
        expect(modelOf(CUSTOMER, platform, model)).toBe(model);
      }
    }
  });
});

describe("ai-run task deadline", () => {
  it("forwards cancellation to the running pre-call and skips pending work", async () => {
    const { AiStreamRepository } = await import("../repository");
    const { HeadlessRun } = await import("./headless-run");
    const { t } = scopedTranslation.scopedT("en-US");
    const logger = createEndpointLogger(false, "en-US");
    const abort = new AbortController();
    const limit = new StreamAbortError(AbortReason.TASK_WATCHDOG);
    const execute = spyOn(dispatch, "runEndpointByName").mockImplementation(
      async () => {
        abort.abort(limit);
        return success({});
      },
    );
    const stream = spyOn(
      AiStreamRepository,
      "createAiStream",
    ).mockResolvedValue(
      fail({
        message: t("info.taskWatchdog"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
    );
    const invoke = (): ReturnType<typeof HeadlessRun.runAndWait> =>
      HeadlessRun.runAndWait({
        data: {
          prompt: "fixture",
          favoriteId: undefined,
          skill: "thea",
          preCalls: [
            { routeId: "first-fixture", args: {} },
            { routeId: "later-fixture", args: {} },
          ],
          rootFolderId: DefaultFolderId.INCOGNITO,
          excludeMemories: true,
          appendThreadId: undefined,
          subFolderId: undefined,
        },
        user: {
          isPublic: true,
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.PUBLIC],
        },
        locale: "en-US",
        t,
        logger,
        toolExecutionContext: makeHeadlessContext(
          abort.signal,
          undefined,
          "UTC",
        ),
      });
    try {
      expect(await invoke()).toMatchObject({
        success: false,
        message: t("info.taskWatchdog"),
      });
      expect(execute).toHaveBeenCalledTimes(1);
      expect(execute.mock.calls[0]?.[0].toolExecutionContext.abortSignal).toBe(
        abort.signal,
      );
      // A pre-call knows the run's persona, so it keeps that persona's picks.
      expect(execute.mock.calls[0]?.[0].toolExecutionContext.skillId).toBe(
        "thea",
      );
      expect(await invoke()).toMatchObject({
        success: false,
        message: t("info.taskWatchdog"),
      });
      expect(execute).toHaveBeenCalledTimes(1);
      expect(stream).not.toHaveBeenCalled();
    } finally {
      execute.mockRestore();
      stream.mockRestore();
    }
  });
});

/**
 * 2026-11-29: a guest called ai-run directly and persisted threads in the
 * BACKGROUND (cron) root with injected pre-calls. Only a guest's own chat
 * turn (AI tool call) or a task may do that.
 */
describe("ai-run guest background runs", () => {
  const guest = {
    isPublic: true as const,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  const baseData = {
    prompt: "fixture",
    model: ChatModelId["CLAUDE_HAIKU_4_5"],
    favoriteId: undefined,
    skill: undefined,
    preCalls: [{ routeId: "fixture", args: {} }],
    rootFolderId: DefaultFolderId.BACKGROUND,
    excludeMemories: true,
    appendThreadId: undefined,
    subFolderId: undefined,
  };

  it("refuses a direct guest run into the background root before pre-calls", async () => {
    const { HeadlessRun } = await import("./headless-run");
    const logger = createEndpointLogger(false, "en-US");
    const warning = spyOn(logger, "warn").mockImplementation(() => undefined);
    const execute = spyOn(dispatch, "runEndpointByName");
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await HeadlessRun.runAndWait({
        data: baseData,
        user: guest,
        locale: "en-US",
        t,
        logger,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      });
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
      expect(execute).not.toHaveBeenCalled();
    } finally {
      execute.mockRestore();
      warning.mockRestore();
    }
  });

  it("only exempts sub-agent and task runs, never signed-in users' checks", async () => {
    const { isGuestDirectBackgroundRun } =
      await import("../repository/request-access");
    const base = {
      isPublic: true,
      rootFolderId: DefaultFolderId.BACKGROUND,
      callerToolCallId: undefined,
      cronTaskId: undefined,
    };
    expect(isGuestDirectBackgroundRun(base)).toBe(true);
    expect(
      isGuestDirectBackgroundRun({ ...base, callerToolCallId: "call_1" }),
    ).toBe(false);
    expect(isGuestDirectBackgroundRun({ ...base, cronTaskId: "task" })).toBe(
      false,
    );
    expect(
      isGuestDirectBackgroundRun({
        ...base,
        rootFolderId: DefaultFolderId.INCOGNITO,
      }),
    ).toBe(false);
    expect(isGuestDirectBackgroundRun({ ...base, isPublic: false })).toBe(
      false,
    );
  });
});
