import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { ChatModelId, getChatModelById } from "next-vibe/agent/ai-stream/models";
import { TurnTiming } from "next-vibe/agent/ai-stream/repository/core/turn-timing";
import * as intake from "next-vibe/agent/ai-stream/repository/intake/messages";
import streamDefinition from "next-vibe/agent/ai-stream/stream/definition";
import { scopedTranslation } from "next-vibe/agent/ai-stream/stream/i18n";
import { ThreadsRepository } from "next-vibe/agent/chat/threads/repository";
import { NO_SKILL_ID } from "next-vibe/agent/skills/constants";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { setHttpSecurityContext } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as inferenceState from "next-vibe/remote-connection/inference-state";
import { NextRequest } from "next-vibe/ui/lib/request";

import * as modelCredit from "./model-credit-phase";

const pg = new PGlite();
void mock.module("next-vibe/database", () => ({
  db: drizzle(pg),
  trackPendingDbWork: (): void => undefined,
}));
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  // Stream setup reads the default skill's overrides before the history check.
  await pg.exec(`
    CREATE TABLE custom_skills (
      slug text, compact_trigger integer, denied_tools jsonb, active_tools jsonb,
      visible_tools jsonb, memory_limit integer, tool_guardrails jsonb,
      voice_model_selection text,
      stt_model_selection text, image_vision_model_selection text,
      video_vision_model_selection text, audio_vision_model_selection text,
      image_gen_model_selection text, music_gen_model_selection text,
      video_gen_model_id text, variants jsonb
    );
    CREATE TABLE chat_settings (user_id uuid, active_favorite_id text);
  `);
});
afterAll(async () => {
  await pg.close();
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
        modelCost: 1,
        balance: 100,
        walletBalance: 100,
      }),
    );
    const ensure = spyOn(ThreadsRepository, "ensureThread").mockResolvedValue(
      success({ threadId, isNew }),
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
