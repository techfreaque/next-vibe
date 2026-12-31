import { APICallError, NoOutputGeneratedError } from "ai";
import { expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { messageMetadataSchema } from "../../../chat/message-schema";
import { createMessagesEmitter } from "../../../chat/threads/[threadId]/messages/emitter";
import { ApiProvider } from "../../../models/models";
import { ChatModelId } from "../../models";
import {
  clearRouteStalls,
  isRouteStalled,
  recordProviderAccountHold,
} from "../../providers/routing/route-stall-breaker";
import { markProviderFailureLogged } from "../../providers/wire/provider-failure-receipt";
import { scopedTranslation } from "../../stream/i18n";
import { StreamErrorType } from "../run-state/constants";
import * as notificationWrites from "../messages/db-writer/notifications";
import { MessageDbWriter } from "../messages/message-db-writer";
import { TurnTiming } from "../timing/turn-timing";
import { StreamErrorHandler, TimeoutErrorHandler } from "./errors";

const THREAD_ID = "00000000-0000-4000-8000-0000000000c1";
const user = {
  isPublic: true as const,
  leadId: "00000000-0000-4000-8000-0000000000c2",
  roles: [],
};
const TOS_REFUSAL =
  'The request is prohibited due to a violation of provider Terms Of Service. HTTP 403 {"error":{"code":403}}';

const REFUSAL = {
  code: "403",
  type: "forbidden",
  message: "The request is prohibited due to a violation of provider Terms",
};

function makeWriter(): MessageDbWriter {
  const logger = createEndpointLogger(false, defaultLocale);
  const ctx = rootlessToolExecutionContext();
  ctx.threadId = THREAD_ID;
  return new MessageDbWriter(
    false,
    logger,
    creditsScopedTranslation.scopedT(defaultLocale).t,
    defaultLocale,
    createMessagesEmitter(logger, user, {
      threadId: THREAD_ID,
      rootFolderId: DefaultFolderId.INCOGNITO,
    }),
    () => undefined,
    ctx,
  );
}

it("logs an empty continuation or timeout without adding a card to a completed answer", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const logged = spyOn(logger, "error").mockImplementation(() => undefined);
  const dbWriter = makeWriter();
  const emit = spyOn(dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
  const common = {
    threadId: THREAD_ID,
    model: ChatModelId.GPT_6_1_TERRA,
    completedAnswer: true,
    user,
    lastParentId: null,
    lastSequenceId: null,
    dbWriter,
    logger,
    t: scopedTranslation.scopedT(defaultLocale).t,
  };
  await StreamErrorHandler.handleStreamError({
    ...common,
    error: new NoOutputGeneratedError(),
    modelConfig: {
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "openai/gpt-6.1-terra",
    },
    providerErrorText: null,
    streamFailureEvidence: {
      streamRunId: null,
      providerRequestIds: [],
      streamedChars: 0,
      completedSteps: 1,
      finishFailure: null,
    },
  });
  await TimeoutErrorHandler.handleTimeout(common);
  expect(logged).toHaveBeenCalledTimes(2);
  expect(emit).not.toHaveBeenCalled();
});

// Prod 12-08 03:02: OpenRouter refused Claude Sonnet / Nano Banana requests
// with a ToS 403 before any output while Kimi answered on the same account.
it("counts an unbilled provider content refusal and keeps a billed one an error", async () => {
  const route = {
    apiProvider: ApiProvider.OPENROUTER,
    providerModel: "anthropic/claude-sonnet-5.5",
  };
  for (const completedSteps of [0, 1]) {
    clearRouteStalls();
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const dbWriter = makeWriter();
    const emit = spyOn(dbWriter, "emitErrorMessage").mockResolvedValue(
      undefined,
    );
    await StreamErrorHandler.handleStreamError({
      error: new NoOutputGeneratedError({
        message: "No output generated. Check the stream for errors.",
      }),
      model: ChatModelId.CLAUDE_SONNET_5_5,
      modelConfig: route,
      providerErrorText: TOS_REFUSAL,
      providerFailure: REFUSAL,
      streamFailureEvidence: {
        streamRunId: null,
        providerRequestIds: [],
        streamedChars: 0,
        completedSteps,
        finishFailure: null,
      },
      threadId: THREAD_ID,
      user,
      lastParentId: null,
      lastSequenceId: null,
      dbWriter,
      logger,
      t: scopedTranslation.scopedT(defaultLocale).t,
    });
    const emitted = emit.mock.calls[0]?.[0];
    if (completedSteps === 0) {
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.UNBILLED_CONTENT_FILTER_REFUSAL,
        expect.objectContaining({
          source: "provider-error-part",
          providerErrorKey: "errors.contentFiltered",
        }),
      );
      expect(emitted?.errorType).toBe(StreamErrorType.CONTENT_FILTERED);
      // T-204: a refusal was stored as status 500 of an external service.
      expect(emitted?.error.errorType).toEqual(ErrorResponseTypes.CONTENT_REFUSED);
      // A refused turn has no debit: its reason is kept on the error message.
      expect(emitted?.refusal).toMatchObject(REFUSAL);
      // Prod 12-08: OpenRouter refuses every Anthropic/Google/OpenAI request
      // of the account, so the next turn must take the model's next route.
      // One thread's refusal holds the route for that thread only; others
      // keep it until a second thread is refused (598971cab3).
      expect(isRouteStalled(route, Date.now(), THREAD_ID)).toBe(true);
      expect(isRouteStalled(route)).toBe(false);
    } else {
      // The loop logged the refusal after billed steps as its error part's
      // error row; the turn ending on it adds no second error row.
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[AI Stream] Turn ended on the provider failure logged above",
        expect.objectContaining({ providerErrorKey: "errors.contentFiltered" }),
      );
      expect(emitted?.errorType).toBe(StreamErrorType.STREAM_ERROR);
      // The provider's own words stay in the error row.
      expect(emitted?.refusal).toEqual({
        code: REFUSAL.code,
        type: REFUSAL.type,
      });
      expect(isRouteStalled(route, Date.now(), THREAD_ID)).toBe(false);
    }
  }
  clearRouteStalls();
});

it("preserves the provider failure when the SDK result has no completed step", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const logError = spyOn(logger, "error").mockImplementation(() => undefined);
  const logInfo = spyOn(logger, "info").mockImplementation(() => undefined);
  const dbWriter = makeWriter();
  const emit = spyOn(dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
  const runId = crypto.randomUUID();
  await StreamErrorHandler.handleStreamError({
    error: new NoOutputGeneratedError({
      message: "No output generated. Check the stream for errors.",
    }),
    model: ChatModelId.CLAUDE_OPUS_5_5,
    modelConfig: {
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "anthropic/claude-opus-5.5",
    },
    providerErrorText: "Upstream closed the connection",
    streamFailureEvidence: {
      streamRunId: runId,
      providerRequestIds: [],
      streamedChars: 0,
      completedSteps: 0,
      finishFailure: null,
    },
    threadId: THREAD_ID,
    user,
    lastParentId: null,
    lastSequenceId: null,
    dbWriter,
    logger,
    t: scopedTranslation.scopedT(defaultLocale).t,
  });
  const emitted = emit.mock.calls[0]?.[0];
  expect(emitted?.messageId).toBeString();
  // The loop logged the error part as this event's error row; the turn
  // ending on it is info and keeps the run and displayed message ids.
  expect(logError).not.toHaveBeenCalled();
  expect(logInfo).toHaveBeenCalledWith(
    "[AI Stream] Turn ended on the provider failure logged above",
    expect.objectContaining({
      providerError: "Upstream closed the connection",
      providerErrorKey: "errors.upstreamConnectionClosed",
      runId,
      messageId: emitted?.messageId,
      streamFailureEvidence: expect.objectContaining({ sdkNoOutput: true }),
    }),
  );
  expect(emitted?.causeKey).toBe(
    "errors.upstreamConnectionClosed",
  );
});

// Prod 2026-12-28: NanoGPT ended a free offer and every turn on it read
// "unknown error", with nothing on the message that named the cause.
it.each([
  ["free_tier_ended", "errors.modelUnavailable"],
  ["some_new_refusal", "errors.streamError"],
])("names a provider's %s refusal on the message", async (code, causeKey) => {
  const dbWriter = makeWriter();
  const emit = spyOn(dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
  const logger = createEndpointLogger(false, defaultLocale);
  const logError = spyOn(logger, "error").mockImplementation(() => undefined);
  await StreamErrorHandler.handleStreamError({
    error: markProviderFailureLogged(
      new APICallError({
        message: "This offer is over",
        url: "https://provider.example/v1/chat/completions",
        requestBodyValues: {},
        statusCode: 400,
      }),
    ),
    model: ChatModelId.GLM_5_3_UNCENSORED,
    modelConfig: {
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "example/model:free",
    },
    providerErrorText: null,
    providerFailure: {
      code,
      type: "invalid_request_error",
      message: "This offer is over",
      requestId: "req_1",
    },
    streamFailureEvidence: {
      streamRunId: null,
      providerRequestIds: [],
      streamedChars: 0,
      completedSteps: 0,
      finishFailure: null,
    },
    threadId: THREAD_ID,
    user,
    lastParentId: null,
    lastSequenceId: null,
    dbWriter,
    logger,
    t: scopedTranslation.scopedT(defaultLocale).t,
  });
  const emitted = emit.mock.calls[0]?.[0];
  expect(emitted?.causeKey).toBe(causeKey);
  expect(emitted?.error.errorType).toEqual(
    ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  );
  expect(emitted?.refusal).toEqual({
    code,
    type: "invalid_request_error",
    requestId: "req_1",
  });
  // The provider wrapper wrote the row; the turn adds no second one.
  expect(logError).not.toHaveBeenCalled();
});

it.each([true, false])(
  "presents a socket reset without an error part with provider receipt %s",
  async (receipted) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const logError = spyOn(logger, "error").mockImplementation(() => undefined);
    const logInfo = spyOn(logger, "info").mockImplementation(() => undefined);
    const dbWriter = makeWriter();
    const emit = spyOn(dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
    const reset = Object.assign(new TypeError("Socket connection closed"), {
      code: "ECONNRESET",
    });
    const error = new APICallError({
      message: "Failed to process successful response",
      url: "https://provider.example/v1/chat/completions",
      requestBodyValues: {},
      statusCode: 200,
      cause: receipted ? markProviderFailureLogged(reset) : reset,
    });
    await StreamErrorHandler.handleStreamError({
      error,
      model: ChatModelId.CLAUDE_OPUS_5_5,
      modelConfig: {
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "anthropic/claude-opus-5.5",
      },
      providerErrorText: null,
      streamFailureEvidence: {
        streamRunId: crypto.randomUUID(),
        providerRequestIds: [],
        streamedChars: 911,
        completedSteps: 0,
        finishFailure: null,
      },
      threadId: THREAD_ID,
      user,
      lastParentId: null,
      lastSequenceId: null,
      dbWriter,
      logger,
      t: scopedTranslation.scopedT(defaultLocale).t,
    });
    expect(emit.mock.calls[0]?.[0]?.causeKey).toBe("errors.upstreamConnectionClosed");
    if (receipted) {
      expect(logError).not.toHaveBeenCalled();
      expect(logInfo).toHaveBeenCalledWith(
        "[AI Stream] Turn ended on the provider failure logged above",
        expect.objectContaining({
          providerFailureLoggedBy: "provider-receipt",
          sawProviderErrorPart: false,
        }),
      );
    } else {
      expect(logError).toHaveBeenCalledTimes(1);
    }
  },
);

// Prod 12-08 17:13: NanoGPT 402 insufficient_balance on Claude Opus 5.5
// (its only working route); each turn was 4 error rows plus the bubble.
it("presents an unbilled turn on a held provider account as temporarily unavailable", async () => {
  clearRouteStalls();
  recordProviderAccountHold(ApiProvider.NANO_GPT, {
    reason: "insufficient-balance",
    until: Date.now() + 60_000,
    refusal: {
      status: 402,
      statusText: "Payment Required",
      body: '{"code":"insufficient_balance"}',
      contentType: "application/json",
    },
  });
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const dbWriter = makeWriter();
  const emit = spyOn(dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
  await StreamErrorHandler.handleStreamError({
    error: new Error("No output generated. Check the stream for errors."),
    model: ChatModelId.CLAUDE_OPUS_5_5,
    modelConfig: {
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "anthropic/claude-opus-5.5",
    },
    providerErrorText:
      'Payment Required HTTP 402 {"error":"Insufficient balance","code":"insufficient_balance"}',
    streamFailureEvidence: {
      streamRunId: null,
      providerRequestIds: [],
      streamedChars: 0,
      completedSteps: 0,
      finishFailure: null,
    },
    threadId: THREAD_ID,
    user,
    lastParentId: null,
    lastSequenceId: null,
    dbWriter,
    logger,
    t: scopedTranslation.scopedT(defaultLocale).t,
  });
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL,
    expect.objectContaining({ source: "chat-stream-error" }),
  );
  const emitted = emit.mock.calls[0]?.[0];
  expect(emitted?.errorType).toBe(StreamErrorType.PROVIDER_ACCOUNT_HELD);
  expect(emitted?.error.message).toContain("Claude Opus 5.5");
  expect(emitted?.error.message).toContain("not charged");
  clearRouteStalls();
});

it("keeps the refusal reason on the stored error message", async () => {
  const timing = new TurnTiming(Date.now());
  timing.startStep(0);
  timing.startAttempt()?.headers(403, "req_refused", undefined, REFUSAL);
  expect(timing.latestProviderFailure()).toEqual({
    ...REFUSAL,
    requestId: "req_refused",
  });
  // A later answered request is not the refused one.
  timing.startAttempt()?.headers(200, "req_answered");
  expect(timing.latestProviderFailure()).toBeUndefined();

  const dbWriter = makeWriter();
  const emitted = spyOn(dbWriter.deps, "wsEmit");
  await dbWriter.emitErrorMessage({
    threadId: THREAD_ID,
    errorType: StreamErrorType.CONTENT_FILTERED,
    error: fail({
      message: scopedTranslation
        .scopedT(defaultLocale)
        .t("errors.contentFiltered"),
      errorType: ErrorResponseTypes.CONTENT_REFUSED,
    }),
    parentId: null,
    sequenceId: null,
    user,
    skipDb: true,
    refusal: REFUSAL,
  });
  const [, payload] = emitted.mock.calls[0] ?? [];
  const row = payload?.responseData?.messages?.[0];
  expect(messageMetadataSchema.parse(row?.metadata).streamError).toEqual({
    key: ErrorResponseTypes.CONTENT_REFUSED.errorKey,
    status: 422,
    refusal: REFUSAL,
  });
});

it("names the route that serves the turn on every error message", async () => {
  const dbWriter = makeWriter();
  const emitted = spyOn(notificationWrites, "emitErrorMessage").mockResolvedValue(
    undefined,
  );
  const route = {
    id: ChatModelId.GPT_6_1_TERRA,
    apiProvider: ApiProvider.OPENROUTER,
    providerModel: "openai/gpt-6.1-terra",
  };
  const failed = {
    threadId: THREAD_ID,
    errorType: StreamErrorType.STREAM_ERROR,
    error: fail({
      message: scopedTranslation.scopedT(defaultLocale).t("errors.timeout"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
    parentId: null,
    sequenceId: null,
    user,
  };
  try {
    dbWriter.servedBy(route);
    await dbWriter.emitErrorMessage(failed);
    dbWriter.servedBy({ ...route, apiProvider: ApiProvider.NANO_GPT });
    await dbWriter.emitErrorMessage({ ...failed, refusal: { code: "busy" } });
    expect(emitted.mock.calls.map(([, params]) => params.refusal)).toEqual([
      {
        providerRoute: {
          model: route.id,
          apiProvider: ApiProvider.OPENROUTER,
          providerModel: route.providerModel,
        },
      },
      {
        code: "busy",
        providerRoute: {
          model: route.id,
          apiProvider: ApiProvider.NANO_GPT,
          providerModel: route.providerModel,
        },
      },
    ]);
  } finally {
    emitted.mockRestore();
  }
});
