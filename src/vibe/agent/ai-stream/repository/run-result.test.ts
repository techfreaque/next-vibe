import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { wrapErrorResponse } from "next-vibe/core/route/next-response";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ANTIGRAVITY_TOOL_PERMISSION_DENIED } from "../providers/native-agent/antigravity/constants";
import { scopedTranslation } from "../stream/i18n";
import { AbortReason } from "./run-state/constants";
import type { shapeRunResult, withFollowUpTurns } from "./run-result";
import type { HeadlessAiStreamResult } from "./setup/setup";

const pg = new PGlite();
let shapeResult: typeof shapeRunResult;
let followUp: typeof withFollowUpTurns;

const { t } = scopedTranslation.scopedT("en-US");
const logger = createEndpointLogger(false, "en-US");
const turn: HeadlessAiStreamResult = {
  lastAiMessageId: "last",
  threadId: "thread",
  lastAiMessageContent: null,
  totalCreditsDeducted: 27,
  pinnedToolCount: 0,
};

beforeAll(async () => {
  const originalDatabase = { ...(await import("next-vibe/database")) };
  await mock.module("next-vibe/database", () => ({
    ...originalDatabase,
    db: drizzle(pg),
  }));
  ({ shapeRunResult: shapeResult, withFollowUpTurns: followUp } =
    await import("./run-result"));
  await pg.exec(`
    CREATE TABLE chat_messages (id text, thread_id text, role text, content text, metadata jsonb, created_at timestamp);
    CREATE TABLE chat_threads (id text, title text, created_at timestamp);
    INSERT INTO chat_messages (id, role, content, metadata) VALUES
      ('last', 'assistant', 'final answer', '{"creditCost": 2, "promptTokens": 9}'),
      ('fallback', 'user', 'the original prompt', '{}');
    INSERT INTO chat_threads VALUES ('thread', 'fixture', '2026-11-25');
    INSERT INTO chat_messages (id, thread_id, role, content, metadata, created_at) VALUES
      ('started', 'woken', 'assistant', 'I started it.', '{}', '2026-11-25 10:00'),
      ('result', 'woken', 'tool', null, '{}', '2026-11-25 10:01'),
      ('answer', 'woken', 'assistant', '<think>ok</think>It is saved.', '{}', '2026-11-25 10:02'),
      ('close', 'woken', 'assistant', '<think>Nothing left.</think>', '{}', '2026-11-25 10:03'),
      ('quiet', 'silent', 'assistant', 'Done.', '{}', '2026-11-25 10:00'),
      ('quiet-close', 'silent', 'assistant', '<think>Done already.</think>', '{}', '2026-11-25 10:01');
  `);
});
afterAll(async () => {
  await pg.close();
});

function result(
  headlessResult: HeadlessAiStreamResult,
  mode: "none" | "new" | "append",
): ReturnType<typeof shapeRunResult> {
  return shapeResult({
    headlessResult,
    isIncognito: mode === "none",
    headlessThreadMode: mode,
    preCallResults: [],
    files: undefined,
    logger,
    t,
  });
}

it("uses the explicit skill for a missing legacy favorite and preserves an owned favorite", async () => {
  const { HeadlessRun } = await import("../run/headless-run");
  const modality = await import("./model-choice/modality-resolver");
  const resolve = spyOn(modality, "resolveModelSkill").mockResolvedValue(
    fail({
      message: t("headless.errors.favoriteNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    }),
  );
  const userId = crypto.randomUUID();
  const invoke = (): ReturnType<typeof HeadlessRun.runAndWait> =>
    HeadlessRun.runAndWait({
      data: {
        prompt: "fixture",
        skill: "thea-dreamer",
        favoriteId: "thea-dreamer",
        rootFolderId: DefaultFolderId.INCOGNITO,
        excludeMemories: true,
        appendThreadId: undefined,
        subFolderId: undefined,
      },
      user: {
        isPublic: false,
        id: userId,
        leadId: crypto.randomUUID(),
        roles: [],
      },
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      locale: "en-US",
      logger,
      t,
    });
  try {
    await pg.exec(
      "CREATE TABLE chat_favorites (user_id uuid, slug text, sub_agent_favorite_id uuid)",
    );
    await invoke();
    expect(resolve.mock.calls.at(-1)?.[0]).toMatchObject({
      skill: "thea-dreamer",
      favoriteId: undefined,
    });
    await pg.query(
      "INSERT INTO chat_favorites (user_id, slug) VALUES ($1, 'thea-dreamer')",
      [userId],
    );
    await invoke();
    expect(resolve.mock.calls.at(-1)?.[0]).toMatchObject({
      skill: undefined,
      favoriteId: "thea-dreamer",
    });
  } finally {
    resolve.mockRestore();
  }
});

it("propagates empty provider failures in new, append and incognito runs even with a committed continuation ID", async () => {
  const providerErrorText =
    "malformed tool call data that could not be repaired";
  for (const mode of ["none", "new", "append"] as const) {
    for (const lastAiMessageId of ["fallback", "last"]) {
      const outcome = await result(
        {
          ...turn,
          lastAiMessageId,
          lastAiMessageContent: "<think>internal</think>  ",
          providerErrorText,
        },
        mode,
      );
      expect(outcome).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        message: t("errors.malformedToolCall"),
      });
      expect(httpFailureSource(outcome)).toEqual({
        stage: "handler-result",
        denialCode: "ai-run-malformedToolCall",
        evidence: {
          contentFiltered: false,
          providerFailure: null,
          providerErrorKey: "errors.malformedToolCall",
          providerError: providerErrorText,
          threadId: "thread",
        },
      });
    }
  }
});

it("returns the localized refusal when the provider filters a textless headless run", async () => {
  for (const mode of ["none", "new", "append"] as const) {
    for (const providerErrorText of [
      null,
      "HTTP 502 upstream returned an error",
    ]) {
      const outcome = await result(
        {
          ...turn,
          lastAiMessageContent: "<think>internal</think>",
          providerFailureFinishReason: "content-filter",
          providerErrorText,
        },
        mode,
      );
      expect(outcome).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        message: t("errors.contentFiltered"),
      });
      expect(httpFailureSource(outcome)).toEqual({
        stage: "handler-result",
        denialCode: "ai-run-provider-content-filtered",
        evidence: {
          contentFiltered: true,
          providerFailure: "content-filter",
          providerErrorKey: providerErrorText ? "errors.providerBusy" : null,
          providerError: providerErrorText,
          threadId: "thread",
        },
      });
    }
  }
});

it("keeps the Antigravity permission refusal even after interim text, without exposing unmapped provider errors", async () => {
  expect(
    await result(
      {
        ...turn,
        lastAiMessageContent: "Interim narration",
        providerFailureFinishReason: "error",
        providerErrorText: ANTIGRAVITY_TOOL_PERMISSION_DENIED,
      },
      "append",
    ),
  ).toMatchObject({
    success: false,
    message: t("errors.antigravityToolPermissionDenied"),
  });
  expect(
    await result(
      {
        ...turn,
        providerFailureFinishReason: "error",
        providerErrorText:
          "Synthetic provider configuration failure at /private/example.cfg",
      },
      "append",
    ),
  ).toMatchObject({ success: false, message: t("errors.streamError") });
});

it("counts no-charge headless refusals and warns on lost writes or charged runs", async () => {
  const { logHeadlessMissingAssistant } = await import("./run-result");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const terminal = { aborted: false, creditsDeducted: 0 };
  const filter = {
    missingAssistantCause: "provider-content-filter",
    streamFailureEvidence: terminal,
  };
  try {
    logHeadlessMissingAssistant(logger, filter);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.HEADLESS_CONTENT_FILTER,
      filter,
    );
    expect(warn).not.toHaveBeenCalled();
    for (const evidence of [
      { ...filter, missingAssistantCause: "answer-streamed-without-write" },
      { ...filter, streamFailureEvidence: { ...terminal, aborted: true } },
      { ...filter, streamFailureEvidence: { ...terminal, creditsDeducted: 1 } },
    ]) {
      logHeadlessMissingAssistant(logger, evidence);
      expect(warn).toHaveBeenLastCalledWith(
        "[AI Stream] Headless stream completed with no assistant message written",
        evidence,
      );
    }
    expect(info).toHaveBeenCalledTimes(1);
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});

it("keeps a headless failure with a provider receipt distinct from an unwritten answer", async () => {
  const { logHeadlessMissingAssistant } = await import("./run-result");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const failure = {
    aborted: false,
    creditsDeducted: 0,
    completedSteps: 0,
    answerTextStreamed: false,
    pendingToolCount: 0,
    terminalProviderFailure: "error",
    providerFailureRecorded: true,
  };
  const evidence = {
    missingAssistantCause: "provider-failure",
    streamFailureEvidence: failure,
  };
  try {
    expect(logHeadlessMissingAssistant(logger, evidence)).toBe(false);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.HEADLESS_PROVIDER_FAILURE,
      evidence,
    );
    expect(warn).not.toHaveBeenCalled();

    for (const fields of [
      { providerFailureRecorded: false },
      { answerTextStreamed: true },
      { creditsDeducted: 1 },
    ]) {
      logHeadlessMissingAssistant(logger, {
        ...evidence,
        streamFailureEvidence: { ...failure, ...fields },
      });
    }
    expect(warn).toHaveBeenCalledTimes(3);
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});

it("counts a confirmed parent Stop before any child output or charge", async () => {
  const { logHeadlessMissingAssistant } = await import("./run-result");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const failure = {
    aborted: true,
    abortHandled: true,
    cancelSource: "cancel-request",
    completedSteps: 0,
    answerTextStreamed: false,
    pendingToolCount: 0,
    creditsDeducted: 0,
  };
  const stopped = {
    parentThreadId: "parent",
    isIncognito: true,
    missingAssistantCause: AbortReason.USER_CANCELLED,
    streamFailureEvidence: failure,
  };
  try {
    expect(logHeadlessMissingAssistant(logger, stopped)).toBe(true);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.HEADLESS_USER_CANCELLED,
      stopped,
    );
    const persistedLocalStop = {
      ...stopped,
      isIncognito: false,
      streamFailureEvidence: { ...failure, cancelSource: "local-request" },
    };
    expect(logHeadlessMissingAssistant(logger, persistedLocalStop)).toBe(true);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.HEADLESS_USER_CANCELLED,
      persistedLocalStop,
    );
    // Prod 2026-12-30 vFrcjMxyLMNt-nhn: the owner deleted the chat of the run.
    const ownChatDeleted = { ...stopped, parentThreadId: null };
    expect(logHeadlessMissingAssistant(logger, ownChatDeleted)).toBe(true);
    expect(warn).not.toHaveBeenCalled();

    for (const ambiguous of [
      { ...stopped, providerError: "provider failed" },
      { ...stopped, missingAssistantCause: AbortReason.LOOP_STOP },
      { ...stopped, streamFailureEvidence: { ...failure, creditsDeducted: 1 } },
      {
        ...stopped,
        streamFailureEvidence: { ...failure, abortHandled: false },
      },
      {
        ...stopped,
        streamFailureEvidence: { ...failure, cancelSource: "thread-gone" },
      },
      {
        ...stopped,
        streamFailureEvidence: { ...failure, answerTextStreamed: true },
      },
    ]) {
      expect(logHeadlessMissingAssistant(logger, ambiguous)).toBe(false);
      expect(warn).toHaveBeenLastCalledWith(
        "[AI Stream] Headless stream completed with no assistant message written",
        ambiguous,
      );
    }
    expect(info).toHaveBeenCalledTimes(3);
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});

it("retains the current partial answer after a terminal content filter", async () => {
  expect(
    await result(
      {
        ...turn,
        lastAiMessageContent: "partial answer",
        providerFailureFinishReason: "content-filter",
      },
      "append",
    ),
  ).toMatchObject({
    success: true,
    data: { text: "partial answer", creditCost: 27 },
  });
});

it("returns the whole run charge instead of the last assistant's charge", async () => {
  for (const mode of ["new", "append"] as const) {
    expect(
      await result({ ...turn, lastAiMessageContent: "final answer" }, mode),
    ).toMatchObject({
      success: true,
      data: { text: "final answer", creditCost: 27, promptTokens: 9 },
    });
  }
  expect(
    await result(
      {
        ...turn,
        lastAiMessageContent: "partial answer",
        providerErrorText: "error",
      },
      "none",
    ),
  ).toMatchObject({
    success: true,
    data: { text: "partial answer", creditCost: 27 },
  });
});

it("retains a zero-cost tool-only completion without returning the user's prompt as the answer", async () => {
  expect(
    await result(
      { ...turn, lastAiMessageId: "fallback", totalCreditsDeducted: 0 },
      "new",
    ),
  ).toMatchObject({
    success: true,
    data: { text: null, creditCost: 0 },
  });
});

it("returns the answer of the follow-up turn, not the empty step that closed it", async () => {
  const answered = {
    turnId: "follow-up",
    totalCreditsDeducted: 4,
    totalCreditsCharged: 3,
  };
  const woken = await followUp(
    {
      ...turn,
      threadId: "woken",
      lastAiMessageId: "started",
      lastAiMessageContent: "I started it.",
    },
    [answered, answered],
    "woken",
  );
  expect(await result(woken, "append")).toMatchObject({
    success: true,
    // 27 for the first turn and 3 for each follow-up.
    data: { text: "It is saved.", lastAiMessageId: "close", creditCost: 33 },
  });

  // The first turn had answered, the follow-up had nothing to add.
  const silent = await followUp(
    {
      ...turn,
      threadId: "silent",
      lastAiMessageId: "quiet",
      lastAiMessageContent: "Done.",
    },
    [answered],
    "silent",
  );
  expect(await result(silent, "append")).toMatchObject({
    success: true,
    data: { text: "Done.", lastAiMessageId: "quiet-close" },
  });

  // The follow-up failed before it wrote anything.
  const broken = await followUp(
    {
      ...turn,
      threadId: "silent",
      lastAiMessageId: "quiet-close",
      lastAiMessageContent: "I started it.",
    },
    [{ ...answered, providerErrorText: "busy" }],
    "silent",
  );
  expect(await result(broken, "append")).toMatchObject({ success: false });

  // Another process answered and could not say what its turn cost.
  const elsewhere = await followUp(
    {
      ...turn,
      threadId: "woken",
      lastAiMessageId: "started",
      lastAiMessageContent: "I started it.",
    },
    [],
    "woken",
  );
  expect(await result(elsewhere, "append")).toMatchObject({
    success: true,
    data: { text: "It is saved.", creditCost: 27 },
  });
});

it("keeps the continuation ID without returning an older assistant answer", async () => {
  expect(
    await result({ ...turn, assistantMessageWritten: false }, "append"),
  ).toMatchObject({
    success: true,
    data: {
      lastAiMessageId: "last",
      text: null,
      promptTokens: null,
      completionTokens: null,
    },
  });
});

it("counts non-cron headless credit setup refusals (including revival) at info while keeping non-402 and relay refusals at warn", async () => {
  const { success } = await import("next-vibe/core/route/response.schema");
  const { ChatMessageRole } = await import("../../chat/enum");
  const { ChatModelId } = await import("../models");
  const { AiStreamRepository } = await import("./index");
  const modality = await import("./model-choice/modality-resolver");
  const setupModule = await import("./setup/setup");
  const { ThreadsRepository } = await import("../../chat/threads/repository");

  const runLogger = createEndpointLogger(false, "en-US");
  const info = spyOn(runLogger, "info").mockImplementation(() => undefined);
  const warn = spyOn(runLogger, "warn").mockImplementation(() => undefined);
  const error = spyOn(runLogger, "error").mockImplementation(() => undefined);
  const resolve = spyOn(modality, "resolveModelSkill").mockResolvedValue(
    success({
      model: ChatModelId.GPT_6_1_TERRA,
      skill: "default",
      favoriteConfig: null,
    }),
  );
  const access = spyOn(
    ThreadsRepository,
    "verifyPostAccessIfThreadExists",
  ).mockResolvedValue(success({ threadExists: false }));
  const setupSpy = spyOn(setupModule, "setupAiStream");

  const baseData = {
    operation: "send" as const,
    rootFolderId: DefaultFolderId.INCOGNITO,
    subFolderId: null,
    threadId: crypto.randomUUID(),
    userMessageId: crypto.randomUUID(),
    parentMessageId: null,
    leafMessageId: null,
    content: "fixture",
    role: ChatMessageRole.USER,
    model: ChatModelId.GPT_6_1_TERRA,
    skill: "default",
    favoriteConfig: null,
    toolConfirmations: null,
    messageHistory: [],
    attachments: null,
    resumeToken: null,
    voiceMode: { enabled: false },
    audioInput: { file: null },
    timezone: "UTC",
    executionContext: { mode: "local" as const },
  };
  const publicUser = {
    isPublic: true as const,
    leadId: crypto.randomUUID(),
    roles: [],
  };

  try {
    setupSpy.mockImplementationOnce(async ({ onCreditRefusal }) => {
      onCreditRefusal({
        gate: "wallet-balance",
        requiredCredits: 4,
        spendableCredits: 1,
      });
      return fail({
        message: t("errors.insufficientCredits"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      });
    });
    const creditRefused = await AiStreamRepository.createAiStream({
      data: { ...baseData, userMessageId: crypto.randomUUID() },
      locale: "en-US",
      logger: runLogger,
      user: publicUser,
      request: undefined,
      t,
      awaitResult: true,
      subAgentDepth: 1,
      parentThreadId: crypto.randomUUID(),
      skipUncensoredConsentGate: true,
    });
    expect(creditRefused).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
    expect(httpFailureSource(creditRefused)).toEqual({
      stage: "handler-result",
      denialCode: "ai-stream-credit-wallet-balance",
      evidence: {
        gate: "wallet-balance",
        requiredCredits: 4,
        spendableCredits: 1,
      },
    });
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.AI_STREAM_HEADLESS_CREDIT_REFUSED,
      expect.objectContaining({
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED.errorCode,
        userKind: "public",
      }),
    );
    if (!creditRefused.success) {
      const response = wrapErrorResponse(creditRefused, runLogger, "en-US");
      expect(response.status).toBe(402);
      expect(await response.json()).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      });
    }
    expect(warn).not.toHaveBeenCalled();

    setupSpy.mockResolvedValueOnce(
      fail({
        message: t("headless.errors.missingModelOrSkill"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
    );
    const validationFailed = await AiStreamRepository.createAiStream({
      // A fresh send: the same userMessageId twice is an ignored duplicate.
      data: { ...baseData, userMessageId: crypto.randomUUID() },
      locale: "en-US",
      logger: runLogger,
      user: publicUser,
      request: undefined,
      t,
      awaitResult: true,
      subAgentDepth: 1,
      skipUncensoredConsentGate: true,
    });
    expect(validationFailed).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(warn).toHaveBeenCalledWith(
      "[AiStream] Setup failed",
      expect.objectContaining({
        errorType: ErrorResponseTypes.VALIDATION_ERROR.errorCode,
      }),
    );

    const until = Date.now() + 60_000;
    setupSpy.mockResolvedValueOnce(
      withRouteFailureSource(
        fail({
          message: t("errors.providerModelDown", {
            model: "Liberty",
            until: new Date(until).toISOString(),
          }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        "handler-result",
        "chat-provider-model-held",
        { provider: "freedomgpt", code: "edge-forbidden", until },
      ),
    );
    const providerRefused = await AiStreamRepository.createAiStream({
      data: { ...baseData, userMessageId: crypto.randomUUID() },
      locale: "en-US",
      logger: runLogger,
      user: publicUser,
      request: undefined,
      t,
      awaitResult: true,
      subAgentDepth: 1,
      skipUncensoredConsentGate: true,
    });
    expect(providerRefused).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    expect(error).toHaveBeenCalledWith(
      "[AiStream] Setup failed",
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          setupDenialCode: "chat-provider-model-held",
          providerHold: {
            provider: "freedomgpt",
            code: "edge-forbidden",
            until,
          },
        }),
      }),
    );

    info.mockClear();
    warn.mockClear();
    setupSpy.mockResolvedValueOnce(
      fail({
        message: t("errors.insufficientCredits"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
    );
    const revivalRefused = await AiStreamRepository.createAiStream({
      data: { ...baseData, userMessageId: crypto.randomUUID() },
      locale: "en-US",
      logger: runLogger,
      user: publicUser,
      request: undefined,
      t,
      awaitResult: true,
      subAgentDepth: 0,
      isRevival: true,
      skipUncensoredConsentGate: true,
    });
    expect(revivalRefused).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.AI_STREAM_HEADLESS_CREDIT_REFUSED,
      expect.objectContaining({
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED.errorCode,
      }),
    );
    expect(warn).not.toHaveBeenCalled();

    warn.mockClear();
    setupSpy.mockResolvedValueOnce(
      fail({
        message: t("errors.insufficientCredits"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
    );
    const relayRefused = await AiStreamRepository.createAiStream({
      data: { ...baseData, userMessageId: crypto.randomUUID() },
      locale: "en-US",
      logger: runLogger,
      user: publicUser,
      request: undefined,
      t,
      awaitResult: true,
      subAgentDepth: 0,
      relayReceiver: true,
      skipUncensoredConsentGate: true,
    });
    expect(relayRefused).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
    expect(warn).toHaveBeenCalledWith(
      "[AiStream] Setup failed",
      expect.objectContaining({
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED.errorCode,
      }),
    );
  } finally {
    setupSpy.mockRestore();
    access.mockRestore();
    resolve.mockRestore();
    info.mockRestore();
    warn.mockRestore();
    error.mockRestore();
  }
});

it("counts a run replaced by a newer run before any output or charge", async () => {
  const { logHeadlessMissingAssistant } = await import("./run-result");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const failure = {
    aborted: true,
    abortHandled: true,
    cancelSource: "replacement",
    completedSteps: 0,
    answerTextStreamed: false,
    pendingToolCount: 0,
    creditsDeducted: 0,
  };
  const superseded = {
    parentThreadId: null,
    isIncognito: false,
    providerError: null,
    missingAssistantCause: AbortReason.SUPERSEDED,
    streamFailureEvidence: failure,
  };
  try {
    expect(logHeadlessMissingAssistant(logger, superseded)).toBe(false);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.HEADLESS_SUPERSEDED,
      superseded,
    );
    expect(warn).not.toHaveBeenCalled();

    for (const ambiguous of [
      { ...superseded, providerError: "provider failed" },
      {
        ...superseded,
        streamFailureEvidence: { ...failure, creditsDeducted: 0.4 },
      },
      {
        ...superseded,
        streamFailureEvidence: { ...failure, completedSteps: 1 },
      },
      {
        ...superseded,
        streamFailureEvidence: { ...failure, cancelSource: "cancel-request" },
      },
      {
        ...superseded,
        streamFailureEvidence: { ...failure, answerTextStreamed: true },
      },
    ]) {
      expect(logHeadlessMissingAssistant(logger, ambiguous)).toBe(false);
      expect(warn).toHaveBeenLastCalledWith(
        "[AI Stream] Headless stream completed with no assistant message written",
        ambiguous,
      );
    }
    expect(info).toHaveBeenCalledTimes(1);
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});

it("says in outcome how the last step ended, whatever the text says", async () => {
  const cases: [
    Partial<HeadlessAiStreamResult>,
    HeadlessAiStreamResult["answerOutcome"],
  ][] = [
    [{ answerOutcome: "answered" }, "answered"],
    // A failure an earlier request recovered from does not unsay the answer.
    [{ answerOutcome: "answered", providerErrorText: "error" }, "answered"],
    [{ answerOutcome: "noFinalAnswer" }, "noFinalAnswer"],
    [
      { answerOutcome: "noFinalAnswer", providerErrorText: "error" },
      "stoppedByProvider",
    ],
    [
      {
        answerOutcome: "noFinalAnswer",
        providerFailureFinishReason: "content-filter",
      },
      "stoppedByProvider",
    ],
    [{ answerOutcome: "stoppedByProvider" }, "stoppedByProvider"],
    // A peer that does not report it: unknown, not guessed.
    [{}, undefined],
  ];
  for (const [fields, expected] of cases) {
    const shaped = await result(
      { ...turn, lastAiMessageContent: "Text.", steps: 3, ...fields },
      "none",
    );
    expect(
      shaped.success ? [shaped.data.outcome, shaped.data.steps] : null,
    ).toEqual([expected, 3]);
  }
});

it("reports the outcome of the turn that answered a wakeUp call, with all steps", async () => {
  const first: HeadlessAiStreamResult = {
    ...turn,
    lastAiMessageId: "started",
    threadId: "woken",
    lastAiMessageContent: "I started it.",
    answerOutcome: "answered",
    steps: 1,
  };
  const woken = await followUp(
    first,
    [{ turnId: "a", answerOutcome: "noFinalAnswer", steps: 2 }],
    "woken",
  );
  expect(woken).toMatchObject({ answerOutcome: "noFinalAnswer", steps: 3 });
});
