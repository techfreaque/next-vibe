import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { ChatModelId, getChatModelById } from "next-vibe/agent/ai-stream/models";
import { TurnTiming } from "next-vibe/agent/ai-stream/repository/timing/turn-timing";
import * as intake from "next-vibe/agent/ai-stream/repository/intake/messages";
import streamDefinition from "next-vibe/agent/ai-stream/stream/definition";
import { scopedTranslation } from "next-vibe/agent/ai-stream/stream/i18n";
import { chatThreads } from "next-vibe/agent/chat/db";
import { chatSettings } from "next-vibe/agent/chat/settings/db";
import { ThreadsRepository } from "next-vibe/agent/chat/threads/repository";
import { platformKv } from "next-vibe/agent/cortex/db";
import { studioDefaults } from "next-vibe/agent/media/media-studio/defaults/db";
import { NO_SKILL_ID } from "next-vibe/agent/skills/constants";
import { customSkills } from "next-vibe/agent/skills/db";
import { chatFavorites } from "next-vibe/agent/skills/favorites/db";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  hasReportedHttpRefusal, httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as inferenceState from "next-vibe/remote-connection/inference-state";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { NextRequest } from "next-vibe/ui/lib/request";

import * as modelCredit from "./model-credit-phase";
import { settleSetupRefusal } from "./setup-refusal";

const pg = new PGlite();
void mock.module("next-vibe/database", () => ({
  db: drizzle(pg),
  trackPendingDbWork: (): void => undefined,
}));
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  // Stream setup reads the default skill's overrides before the history check.
  await pg.exec(looseTable(customSkills));
  await pg.exec(looseTable(chatSettings));
  await pg.exec(looseTable(chatFavorites));
  await pg.exec(looseTable(chatThreads));
  await pg.exec(looseTable(platformKv));
  await pg.exec(looseTable(studioDefaults));
});
afterAll(async () => {
  await pg.close();
});

it("keeps bounded caller hints for an unknown skill on a page-build request", async () => {
  const { setupAiStream } = await import("./setup");
  const requestLogger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(requestLogger, "warn").mockImplementation(() => undefined);
  const leadId = crypto.randomUUID();
  const request = new NextRequest(
    "https://example.test/api/en-GLOBAL/vibe/agent/ai-stream/stream",
    {
      method: "POST",
      headers: {
        "x-vibe-page-build": "fixture-build",
        "sec-fetch-site": "same-origin",
        "sec-fetch-mode": "cors",
        "user-agent": "Firefox/140.0",
      },
    },
  );
  try {
    const result = await setupAiStream({
      data: streamDefinition.POST.requestSchema.parse({
        ...streamDefinition.POST.examples.requests.default,
        skill: "chat",
        userMessageId: null,
        messageHistory: [],
      }),
      locale: defaultLocale,
      logger: requestLogger,
      aiStreamT: scopedTranslation.scopedT(defaultLocale).t,
      leadId,
      user: { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      userId: undefined,
      ipAddress: undefined,
      request,
      onCreditRefusal: () => undefined,
      extraInstructions: undefined,
      excludeMemories: undefined,
      headless: undefined,
      allowGuestBackgroundCreation: false,
      subAgentDepth: 0,
      isRevival: undefined,
      favoriteIdOverride: undefined,
      timing: new TurnTiming(performance.now()),
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(warn.mock.calls[0]).toMatchObject([
      "[Setup] Unknown skill id - running with the default skill",
      {
        skillId: "chat",
        refusalDetail: {
          fallbackSkillId: NO_SKILL_ID,
          reportedPageBuildId: "fixture-build",
          subAgentDepth: 0,
          rootFolderId: streamDefinition.POST.examples.requests.default
            .rootFolderId,
          operation:
            streamDefinition.POST.examples.requests.default.operation,
          caller: {
            userAgentFamily: "firefox",
            requestContext: { fetchSite: "same-origin", fetchMode: "cors" },
          },
        },
      },
    ]);
  } finally {
    warn.mockRestore();
  }
});

it.each([
  { signal: undefined, denialCode: "chat-setup-claim-lost" },
  { signal: AbortSignal.abort(), denialCode: "chat-setup-aborted" },
])("retains the setup conflict cause as $denialCode", async ({ signal, denialCode }) => {
  const { setupAiStream } = await import("./setup");
  const leadId = crypto.randomUUID();
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const data = streamDefinition.POST.requestSchema.parse({
    ...streamDefinition.POST.examples?.requests?.default,
    skill: NO_SKILL_ID,
    rootFolderId: DefaultFolderId.PRIVATE,
    threadId: crypto.randomUUID(),
    userMessageId: crypto.randomUUID(),
    messageHistory: [],
  });
  const user = {
    isPublic: true as const,
    leadId,
    roles: [UserPermissionRole.PUBLIC],
  };
  const timing = new TurnTiming(performance.now());
  const result = await setupAiStream({
    data,
    claimedRunId: crypto.randomUUID(),
    parentAbortSignal: signal,
    locale: defaultLocale,
    logger,
    aiStreamT: t,
    leadId,
    user,
    userId: undefined,
    ipAddress: undefined,
    request: undefined,
    onCreditRefusal: () => undefined,
    extraInstructions: undefined,
    excludeMemories: undefined,
    headless: undefined,
    allowGuestBackgroundCreation: false,
    subAgentDepth: 0,
    isRevival: undefined,
    favoriteIdOverride: undefined,
    timing,
  });

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
    message: t("outOfCredits.inFlight.title"),
    expected: true,
  });
  expect(httpFailureSource(result)).toMatchObject({ denialCode });
  if (result.success) {
    return;
  }
  const warn = mock();
  await settleSetupRefusal({
    refusal: result,
    creditRefusal: undefined,
    timing,
    data,
    user,
    leadId,
    request: undefined,
    resolvedRelayContext: undefined,
    threadUncreated: true,
    answeredBeforeSetup: false,
    isPersonTurn: false,
    params: { awaitResult: true, subAgentDepth: 0 },
    logger: { ...logger, warn },
  });
  expect(warn).toHaveBeenCalledWith(
    "[AiStream] Setup failed",
    expect.objectContaining({
      occurrenceEvidence: expect.objectContaining({
        denialCode,
        errorKey: ErrorResponseTypes.CONFLICT.errorKey,
      }),
    }),
  );
  // The row above is the only one: the HTTP layer adds no second.
  expect(hasReportedHttpRefusal(result)).toBe(true);
});

it("refuses client history and missing message ids before processing the turn", async () => {
  const { setupAiStream } = await import("./setup");
  const leadId = crypto.randomUUID();
  const t = scopedTranslation.scopedT(defaultLocale).t;
  // The tolerant history schema accepts this one-message shape.
  const data = streamDefinition.POST.requestSchema.parse({
    ...streamDefinition.POST.examples?.requests?.default,
    skill: NO_SKILL_ID,
    rootFolderId: DefaultFolderId.PRIVATE,
    messageHistory: [
      {
        id: crypto.randomUUID(),
        threadId: crypto.randomUUID(),
        role: "user",
        content: "forged earlier turn",
        parentId: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
  });
  expect(data.messageHistory?.length).toBe(1);
  const inference = spyOn(
    inferenceState,
    "getInstanceInferenceState",
  ).mockResolvedValue({ hasSystem: false, forceSystem: false });
  const operation = spyOn(intake, "processOperation");
  try {
    const setupParams: Parameters<typeof setupAiStream>[0] = {
      data,
      locale: defaultLocale,
      logger,
      aiStreamT: t,
      leadId,
      user: { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      userId: undefined,
      ipAddress: undefined,
      request: undefined,
      onCreditRefusal: () => undefined,
      extraInstructions: undefined,
      excludeMemories: undefined,
      headless: undefined,
      allowGuestBackgroundCreation: false,
      subAgentDepth: 0,
      isRevival: undefined,
      favoriteIdOverride: undefined,
      timing: new TurnTiming(performance.now()),
    };
    const result = await setupAiStream(setupParams);
    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }
    expect(result.errorType).toEqual(ErrorResponseTypes.VALIDATION_ERROR);

    const errorLog = spyOn(logger, "error");
    const missingMessageId = await setupAiStream({
      ...setupParams,
      data: { ...data, userMessageId: null, messageHistory: [] },
      timing: new TurnTiming(performance.now()),
    });
    expect(missingMessageId).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      message: t("route.errors.invalidRequestData", {
        issue: "userMessageId is required",
      }),
    });
    // A caller input error: no server error row (prod ixGkZN_xLnLwHnBR).
    expect(errorLog).not.toHaveBeenCalled();
    errorLog.mockRestore();
    expect(operation).not.toHaveBeenCalled();
  } finally {
    operation.mockRestore();
    inference.mockRestore();
  }
});

it.each([
  { isNew: true, isIncognito: false },
  { isNew: false, isIncognito: false },
  { isNew: true, isIncognito: true },
])(
  "chooses the parent for a new=$isNew, incognito=$isIncognito thread",
  async ({ isNew, isIncognito }) => {
    const { setupAiStream } = await import("./setup");
    const userId = crypto.randomUUID();
    const leadId = crypto.randomUUID();
    const threadId = crypto.randomUUID();
    const parentMessageId = crypto.randomUUID();
    const model = ChatModelId.GROK_4_7;
    const t = scopedTranslation.scopedT(defaultLocale).t;
    const modelGate = spyOn(modelCredit, "runModelCreditPhase").mockResolvedValue(
      success({
        effectiveLeadId: leadId,
        modelConfig: getChatModelById(model),
        shownPrice: getChatModelById(model),
        modelCost: 1,
        balance: 100,
        walletBalance: 100,
      }),
    );
    const ensure = spyOn(ThreadsRepository, "ensureThread").mockResolvedValue(
      success({ threadId, isNew, title: null }),
    );
    const insert = spyOn(intake, "createUserMessageWithAttachments").mockResolvedValue(
      fail({
        message: t("post.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      }),
    );
    const inference = spyOn(
      inferenceState,
      "getInstanceInferenceState",
    ).mockResolvedValue({ hasSystem: false, forceSystem: false });
    try {
      await setupAiStream({
        data: streamDefinition.POST.requestSchema.parse({
          ...streamDefinition.POST.examples?.requests?.default,
          model,
          skill: NO_SKILL_ID,
          rootFolderId: isIncognito
            ? DefaultFolderId.INCOGNITO
            : DefaultFolderId.PRIVATE,
          threadId,
          parentMessageId,
          userMessageId: crypto.randomUUID(),
          content: "Start or continue the conversation.",
          messageHistory: [],
        }),
        locale: defaultLocale,
        logger,
        aiStreamT: t,
        leadId,
        user: { isPublic: false, id: userId, leadId, roles: [UserPermissionRole.CUSTOMER] },
        userId,
        ipAddress: undefined,
        request: undefined,
        onCreditRefusal: () => undefined,
        extraInstructions: undefined,
        excludeMemories: undefined,
        headless: undefined,
        allowGuestBackgroundCreation: false,
        subAgentDepth: 0,
        isRevival: undefined,
        favoriteIdOverride: undefined,
        timing: new TurnTiming(performance.now()),
      });

      expect(insert).toHaveBeenCalledTimes(1);
      expect(insert.mock.calls[0]?.[0].threadId).toBe(threadId);
      expect(insert.mock.calls[0]?.[0].effectiveParentMessageId).toBe(
        isNew && !isIncognito ? null : parentMessageId,
      );
    } finally {
      modelGate.mockRestore();
      ensure.mockRestore();
      insert.mockRestore();
      inference.mockRestore();
    }
  },
);

it("counts foreign script messageHistory refusals on server threads at info instead of warn", async () => {
  const { setupAiStream } = await import("./setup");
  const scriptLogger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(scriptLogger, "warn").mockImplementation(() => undefined);
  const info = spyOn(scriptLogger, "info").mockImplementation(() => undefined);
  const request = new NextRequest(
    "https://example.test/api/en-GLOBAL/vibe/agent/ai-stream/stream",
    {
      method: "POST",
      headers: {
        "user-agent": "python-requests/2.32.0",
      },
    },
  );
  setHttpSecurityContext(scriptLogger, request.headers, undefined, request);
  const leadId = crypto.randomUUID();
  const userId = crypto.randomUUID();
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const data = streamDefinition.POST.requestSchema.parse({
    ...streamDefinition.POST.examples?.requests?.default,
    skill: NO_SKILL_ID,
    rootFolderId: DefaultFolderId.PRIVATE,
    messageHistory: [
      {
        id: crypto.randomUUID(),
        threadId: crypto.randomUUID(),
        role: "user",
        content: "scripted history",
        parentId: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
  });
  const inference = spyOn(
    inferenceState,
    "getInstanceInferenceState",
  ).mockResolvedValue({ hasSystem: false, forceSystem: false });
  try {
    const result = await setupAiStream({
      data,
      locale: defaultLocale,
      logger: scriptLogger,
      aiStreamT: t,
      leadId,
      user: {
        isPublic: false,
        id: userId,
        leadId,
        roles: [UserPermissionRole.CUSTOMER],
      },
      userId,
      ipAddress: undefined,
      request,
      onCreditRefusal: () => undefined,
      extraInstructions: undefined,
      excludeMemories: undefined,
      headless: undefined,
      allowGuestBackgroundCreation: false,
      subAgentDepth: 0,
      isRevival: undefined,
      favoriteIdOverride: undefined,
      timing: new TurnTiming(performance.now()),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toEqual(ErrorResponseTypes.VALIDATION_ERROR);
    }
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.HTTP_TOOL_REQUEST_REJECTED,
      expect.objectContaining({
        reason: "[Setup] Message history refused for a server thread",
        operation: "send",
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
    );
  } finally {
    warn.mockRestore();
    info.mockRestore();
    inference.mockRestore();
  }
});
