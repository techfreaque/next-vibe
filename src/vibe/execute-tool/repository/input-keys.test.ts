/**
 * Unknown argument names never vanish silently.
 *
 * IK-1..3: auditInputKeys / isEveryKeyUnknown (pure)
 * IK-4..6: executeGenericHandler names dropped keys (prod 2026-11-26:
 *          credits/admin-add received an empty body)
 */

import "server-only";

import { describe, expect, it, mock } from "bun:test";
import { createHash } from "node:crypto";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import { BEARER_LEAD_ID_SEPARATOR } from "@/env/constants";

import { coreEnv } from "../../core/env";
import { defaultLocale } from "../../core/i18n/core/config";
import type { GenericHandlerBase } from "../../core/route/handler";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
  setHttpSecurityContext,
  withRouteFailureSource,
} from "../../logger/security-event";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import { scopedTranslation as aiTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import { takesArguments } from ".";
import { RouteExecutionExecutor } from "./core";
import {
  auditInputKeys,
  isEveryKeyUnknown,
  splitUrlPathArgs,
} from "./input-keys";

const logger = createEndpointLogger(false, defaultLocale);

const admin: JwtPrivatePayloadType = {
  id: "11111111-1111-4111-8111-111111111111",
  leadId: "22222222-2222-4222-8222-222222222222",
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
};

const definition = {
  requestSchema: z.object({ targetUserId: z.string(), amount: z.number() }),
  requestUrlPathParamsSchema: z.object({ id: z.string() }),
};

function runWithInput(params: {
  data: Record<string, string | number>;
  platform: Platform;
  handler: GenericHandlerBase;
  requestLogger?: EndpointLogger;
}): ReturnType<typeof RouteExecutionExecutor.executeGenericHandler> {
  return RouteExecutionExecutor.executeGenericHandler({
    toolName: "grant-credits",
    data: params.data,
    urlPathParams: {},
    user: admin,
    locale: defaultLocale,
    logger: params.requestLogger ?? logger,
    platform: params.platform,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    preloadedHandler: params.handler,
  });
}

it("helps the caller discover registered tools after a local catalog miss", async () => {
  const missingTool = "fixture-unregistered";
  const requestLogger = createEndpointLogger(false, defaultLocale);
  const request = new NextRequest(
    "https://example.test/api/en-US/vibe/execute-tool",
  );
  setHttpSecurityContext(requestLogger, request.headers, undefined, request);
  const result = await RouteExecutionExecutor.executeGenericHandler({
    toolName: ` ${missingTool} `,
    data: {},
    user: admin,
    locale: defaultLocale,
    logger: requestLogger,
    platform: Platform.NEXT_API,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    preloadedHandler: null,
  });
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
  });
  if (!result.success) {
    expect(result.message).toContain(TOOL_HELP_ALIAS);
    expect(httpFailureSource(result)).toMatchObject({
      denialCode: "tool-route-not-in-local-catalog",
      evidence: {
        catalogLookupAlias: TOOL_HELP_ALIAS,
        requestedToolTag: createHash("sha256")
          .update(missingTool)
          .digest("hex")
          .slice(0, 16),
        requestedToolLength: missingTool.length,
        requestedToolHadOuterSpace: true,
        requestedToolHasWhitespace: false,
        requestedToolHasNewline: false,
        requestedToolStartsWithBrace: false,
        requestedToolHasBrace: false,
        requestedToolHasAngleBracket: false,
        requestedToolHasThinkClose: false,
        requestedToolHasToolCallTag: false,
        requestedToolHasArgKeyTag: false,
        requestedToolHasSlash: false,
      },
    });
    expect(JSON.stringify(httpFailureSource(result))).not.toContain(
      missingTool,
    );
  }
});

it("names eligible registered alternatives for a guessed HTTP tool", async () => {
  for (const role of [UserPermissionRole.ADMIN, UserPermissionRole.CUSTOMER]) {
    const result = await RouteExecutionExecutor.executeGenericHandler({
      toolName: "support-ticket-thread",
      data: { ticketId: "T-1" },
      user: { ...admin, roles: [role] },
      locale: defaultLocale,
      logger,
      platform: Platform.NEXT_API,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
    });
    if (!result.success) {
      expect(result.message).toMatch(/\bsupport-ticket(?:,|\.)/);
      // The row names what the guess was near, never the guess itself.
      const source = httpFailureSource(result);
      expect(source).toMatchObject({
        evidence: {
          closestTools: expect.arrayContaining(["support-ticket"]),
        },
      });
      expect(JSON.stringify(source)).not.toContain("support-ticket-thread");
      if (role === UserPermissionRole.ADMIN) {
        expect(result.message).toMatch(/\bsupport-thread(?:,|\.)/);
        expect(result.message).toMatch(/\bsupport-ticket-admin(?:,|\.)/);
      } else {
        expect(result.message).not.toContain("support-thread");
        expect(result.message).not.toContain("support-ticket-admin");
      }
    }
  }
});

it("keeps safe catalog evidence when a malformed tool name contains brackets", async () => {
  const result = await RouteExecutionExecutor.executeGenericHandler({
    toolName: "cortex-read<private fixture text>",
    data: {},
    user: admin,
    locale: defaultLocale,
    logger,
    platform: Platform.AI,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    preloadedHandler: null,
  });
  expect(result).toMatchObject({ success: false });
  if (!result.success) {
    const source = httpFailureSource(result);
    expect(source).toMatchObject({
      denialCode: "tool-route-not-in-local-catalog",
      evidence: {
        requestedToolHasAngleBracket: true,
        angleBracketAtStart: false,
        angleBracketAtEnd: true,
        angleBracketAliasCandidates: ["cortex-read"],
      },
    });
    expect(JSON.stringify(source)).not.toContain("private fixture text");
  }
});

it("runs the one tool named inside leftovers of the model's call markup", async () => {
  const run = async (toolName: string): Promise<string | undefined> => {
    const result = await RouteExecutionExecutor.executeGenericHandler({
      toolName,
      data: {},
      user: admin,
      locale: defaultLocale,
      logger,
      platform: Platform.AI,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    return result.success
      ? "ran"
      : (httpFailureSource(result)?.denialCode ?? "reached-the-tool");
  };
  const missing = "tool-route-not-in-local-catalog";
  for (const name of ["<tag>rename-thread", "<tag>rename-thread</tag>"]) {
    expect(await run(name)).toBe(await run("rename-thread"));
    expect(await run(name)).not.toBe(missing);
  }
  // Two tools, or text beside the markup: nothing says which one was meant.
  expect(await run("<tag>rename-thread<cortex-read>")).toBe(missing);
  expect(await run("<tag>rename-thread some text")).toBe(missing);
});

it("corrects arguments sent as part of a tool name without dispatch or echo", async () => {
  const result = await RouteExecutionExecutor.executeGenericHandler({
    toolName: 'cortex-read {"path": "/documents/private-fixture.md"}',
    data: {},
    user: admin,
    locale: defaultLocale,
    logger,
    platform: Platform.AI,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    preloadedHandler: null,
  });
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
  });
  if (!result.success) {
    expect(result.message).toContain("Put the arguments in input");
    const source = httpFailureSource(result);
    expect(source).toMatchObject({
      denialCode: "tool-route-not-in-local-catalog",
      evidence: { registeredNameBeforeArguments: "cortex-read" },
    });
    expect(JSON.stringify({ result, source })).not.toContain("private-fixture");
  }
});

it("names the registered read tool for a '-get' guess of it", async () => {
  // prod 2026-12-18: "support-ticket-admin-get" for the read tool
  // "support-ticket-admin"; the refusal now names the tool to call.
  const requestLogger = createEndpointLogger(false, defaultLocale);
  const request = new NextRequest(
    "https://example.test/api/en-US/vibe/execute-tool",
  );
  setHttpSecurityContext(requestLogger, request.headers, undefined, request);
  const result = await RouteExecutionExecutor.executeGenericHandler({
    toolName: "support-ticket-admin-get",
    data: {},
    user: admin,
    locale: defaultLocale,
    logger: requestLogger,
    platform: Platform.NEXT_API,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    preloadedHandler: null,
  });
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toContain('"support-ticket-admin"');
    expect(httpFailureSource(result)).toMatchObject({
      evidence: { registeredReadAliasHint: "support-ticket-admin" },
    });
  }
});

it("dispatches a '-get' guess to the read tool it names (prod z1UjNyRkv3rR9BGD recurred)", async () => {
  // The refusal named the tool, yet new callers kept guessing "-get" beside
  // "support-ticket-admin-update" / "-reply". The registry lookup now
  // reaches the same GET endpoint instead of refusing the call.
  const requestLogger = createEndpointLogger(false, defaultLocale);
  const result = await RouteExecutionExecutor.executeGenericHandler({
    toolName: "support-ticket-admin-get",
    data: {},
    user: admin,
    locale: defaultLocale,
    logger: requestLogger,
    platform: Platform.NEXT_API,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
  });
  // It reached the read endpoint: its own input check names ticketId.
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(JSON.stringify(httpFailureSource(result) ?? null)).not.toContain(
      "tool-route-not-in-local-catalog",
    );
    expect(result.message).toContain("ticketId");
  }
});

describe("auditInputKeys", () => {
  it("IK-1: declared keys pass", () => {
    expect(
      auditInputKeys({
        definition,
        data: { targetUserId: "u", amount: 1 },
        urlPathParams: { id: "x" },
      }),
    ).toBeNull();
  });

  it("IK-2: misnamed keys are named next to the expected ones", () => {
    const audit = auditInputKeys({
      definition,
      data: { email: "secret@example.com", credits: 5 },
      urlPathParams: {},
    });
    expect(audit).toEqual({
      unknownKeys: ["credits", "email"],
      expectedKeys: ["amount", "id", "targetUserId"],
      knownKeyCount: 0,
    });
    expect(audit && isEveryKeyUnknown(audit)).toBe(true);
  });

  it("IK-3: a no-argument endpoint is never 'every key unknown'", () => {
    const audit = auditInputKeys({
      definition: {
        requestSchema: z.object({}),
        requestUrlPathParamsSchema: z.object({}),
      },
      data: { random_string: "x" },
      urlPathParams: {},
    });
    expect(audit?.unknownKeys).toEqual(["random_string"]);
    expect(audit && isEveryKeyUnknown(audit)).toBe(false);
  });
});

describe("splitUrlPathArgs", () => {
  const message = {
    requestUrlPathParamsSchema: z.object({
      threadId: z.string(),
      messageId: z.string(),
    }),
  };

  it("keeps sent path params when another one is missing", () => {
    expect(
      splitUrlPathArgs(message, { messageId: "m1", rootFolderId: "private" }),
    ).toEqual({
      urlPathParams: { messageId: "m1" },
      data: { rootFolderId: "private" },
    });
  });

  it("splits a complete call and leaves path-less endpoints alone", () => {
    expect(
      splitUrlPathArgs(message, { threadId: "t1", messageId: "m1", limit: 5 }),
    ).toEqual({
      urlPathParams: { threadId: "t1", messageId: "m1" },
      data: { limit: 5 },
    });
    expect(
      splitUrlPathArgs(
        { requestUrlPathParamsSchema: z.never() },
        { query: "x" },
      ),
    ).toEqual({ urlPathParams: {}, data: { query: "x" } });
  });
});

describe("executeGenericHandler unknown keys", () => {
  it("IK-4: no argument reaches the target -> fail before running it", async () => {
    let runs = 0;
    const result = await runWithInput({
      data: { email: "secret@example.com", credits: 5 },
      platform: Platform.NEXT_API,
      handler: async () => {
        runs += 1;
        return success({});
      },
    });
    expect(runs).toBe(0);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType.errorKey).toBe(
        ErrorResponseTypes.VALIDATION_ERROR.errorKey,
      );
      expect(httpFailureSource(result)).toMatchObject({
        stage: "request-validation",
        denialCode: "tool-input-all-keys-unrecognized",
      });
      expect(result.message).toContain("credits, email");
      expect(result.message).toContain("targetUserId");
      expect(result.message).not.toContain("secret@example.com");
    }
  });

  it("IK-5: stored cron inputs still run", async () => {
    let runs = 0;
    await runWithInput({
      data: { email: "x@example.com" },
      platform: Platform.CRON,
      handler: async () => {
        runs += 1;
        return success({});
      },
    });
    expect(runs).toBe(1);
  });

  it("attributes rejected HTTP arguments without logging their values", async () => {
    const warn = mock<EndpointLogger["warn"]>();
    const requestLogger = { ...logger, warn };
    setHttpSecurityContext(requestLogger, new Headers(), () => ({
      auth: "cookie",
      client: "browser",
      path: "/api/en-US/credits/admin-add",
    }));

    const rejected = await runWithInput({
      data: { credits: "fixture-private" },
      platform: Platform.NEXT_API,
      handler: async () => success({}),
      requestLogger,
    });
    // This row is the only one: the HTTP layer adds none.
    expect(rejected.success || hasReportedHttpRefusal(rejected)).toBe(true);

    expect(warn).toHaveBeenCalledWith(
      "[Route Execution Executor] Unknown input keys",
      expect.objectContaining({
        unknownKeys: "credits",
        httpValidationDetail: {
          disposition: "rejected",
          request: {
            auth: "cookie",
            client: "browser",
            path: "/api/en-US/credits/admin-add",
          },
        },
      }),
    );
    expect(JSON.stringify(warn.mock.calls)).not.toContain("fixture-private");
  });

  it("keeps a safe input-key receipt for each rejected or forwarded call", async () => {
    const warn = mock<EndpointLogger["warn"]>();
    const requestLogger = { ...logger, warn };
    const handler = mock<GenericHandlerBase>(async () => success({}));
    await runWithInput({
      data: { "fixture-private-key": "fixture-private-value" },
      platform: Platform.NEXT_API,
      handler,
      requestLogger,
    });
    await runWithInput({
      data: {
        targetUserId: "fixture-private-value",
        "fixture-private-key": "fixture-private-value",
      },
      platform: Platform.NEXT_API,
      handler,
      requestLogger,
    });

    expect(handler).toHaveBeenCalledTimes(1);
    for (const [index, disposition] of ["rejected", "forwarded"].entries()) {
      const occurrence = warn.mock.calls[index]?.[1];
      expect(occurrence).toMatchObject({
        occurrenceEvidence: {
          inputKeyDisposition: disposition,
          knownInputKeyCount: index,
          unknownInputKeyCount: 1,
          pathParamCount: 0,
          bodyKeyCount: index + 1,
        },
      });
      if (
        occurrence &&
        typeof occurrence === "object" &&
        "occurrenceEvidence" in occurrence
      ) {
        expect(JSON.stringify(occurrence.occurrenceEvidence)).not.toContain(
          "fixture-private",
        );
      }
    }
  });

  it("counts a script stopped by key validation and warns if its call still runs", async () => {
    const origin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
    const request = new NextRequest(
      `${origin}/api/en-GLOBAL/vibe/execute-tool`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${BEARER_LEAD_ID_SEPARATOR}${crypto.randomUUID()}`,
          origin,
          referer: `${origin}/en-GLOBAL/chat`,
          "user-agent": "Mozilla/5.0",
        },
      },
    );
    const info = mock<EndpointLogger["info"]>();
    const warn = mock<EndpointLogger["warn"]>();
    const requestLogger = { ...logger, info, warn };
    const handler = mock<GenericHandlerBase>(async () => success({}));
    setHttpSecurityContext(requestLogger, request.headers, undefined, request);

    const rejected = await runWithInput({
      data: { credits: 5 },
      platform: Platform.NEXT_API,
      handler,
      requestLogger,
    });
    expect(rejected.success).toBe(false);
    if (!rejected.success) {
      expect(hasReportedHttpRefusal(rejected)).toBe(true);
    }
    expect(handler).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
      expect.objectContaining({
        unknownKeys: "credits",
        occurrenceEvidence: expect.objectContaining({
          denialCode: "tool-input-all-keys-unrecognized",
          guestLeadOnlyBearer: true,
        }),
      }),
    );

    const forwarded = await runWithInput({
      data: { credits: 5, targetUserId: "fixture" },
      platform: Platform.NEXT_API,
      handler,
      requestLogger,
    });
    expect(forwarded.success).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "[Route Execution Executor] Unknown input keys",
      expect.objectContaining({
        unknownKeys: "credits",
        occurrenceEvidence: expect.objectContaining({ denialCode: null }),
      }),
    );
  });

  it("IK-6: a validation failure names the dropped keys", async () => {
    const { t } = aiTranslation.scopedT(defaultLocale);
    const targetMessage = t("executeTool.post.errors.validation.description");
    const result = await runWithInput({
      data: { targetUserId: "u", credits: 5 },
      platform: Platform.CLI,
      handler: async () =>
        withRouteFailureSource(
          fail({
            message: targetMessage,
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "fixture-invalid-input",
        ),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toContain("credits");
      expect(result.cause?.message).toBe(targetMessage);
      expect(httpFailureSource(result)).toMatchObject({
        stage: "handler-result",
        denialCode: "fixture-invalid-input",
      });
    }
  });
});

describe("empty input hint", () => {
  it("IK-7: is said only for a tool that has arguments", async () => {
    expect(await takesArguments("x-post")).toBe(true);
    expect(await takesArguments("x-connect")).toBe(false);
  });
});
