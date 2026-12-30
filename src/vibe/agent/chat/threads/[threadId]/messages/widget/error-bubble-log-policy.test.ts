import { describe, expect, it } from "bun:test";
import {
  isClientOperationalOutcome,
  OperationalOutcome,
} from "next-vibe/logger/operational-outcomes";

import {
  CONTEXT_REFUSAL_CAUSES,
  StreamErrorType,
} from "../../../../../ai-stream/repository/run-state/constants";
import { ChatMessageRole } from "../../../../enum";
import {
  canContinueFromError,
  classifyErrorBubbleLog,
  findFailedTurnUserMessage,
  hasSavedOutputBeforeError,
  resolveErrorBubblePresentation,
} from "./error-bubble-log-policy";

describe("classifyErrorBubbleLog", () => {
  it("counts a reported setup failure in both the sender and listener tabs", () => {
    const serverSetupReport = { requestId: "request-123", status: 400 };
    const common = {
      isCreditRefusal: false,
      isLocalOnly: false,
      serverSetupReport,
    };
    const counted: ReturnType<typeof classifyErrorBubbleLog> = {
      level: "info",
      message: OperationalOutcome.SERVER_LOGGED_STREAM_ERROR_BUBBLE_SHOWN,
      reported: true,
    };
    expect(classifyErrorBubbleLog({ ...common, errorType: "400" })).toMatchObject(
      counted,
    );
    expect(
      classifyErrorBubbleLog({
        ...common,
        errorType: "HTTP_ERROR",
        clientFailureRequestId: serverSetupReport.requestId,
      }),
    ).toMatchObject(counted);
    // A later failure can replace the content of this same server card.
    expect(
      classifyErrorBubbleLog({
        ...common,
        errorType: "HTTP_ERROR",
        clientFailureRequestId: "request-456",
      }).level,
    ).toBe("error");
    expect(
      classifyErrorBubbleLog({
        ...common,
        errorType: "HTTP_ERROR",
      }).level,
    ).toBe("error");
  });
  it("counts a reported setup failure on a card no database row holds (prod YkOmWHqYZcksq6vy)", () => {
    const local = { isCreditRefusal: false, isLocalOnly: true };
    expect(
      classifyErrorBubbleLog({
        ...local,
        errorType: "500",
        serverSetupReport: { requestId: "request-123", status: 500 },
      }),
    ).toMatchObject({
      level: "info",
      message: OperationalOutcome.SERVER_LOGGED_STREAM_ERROR_BUBBLE_SHOWN,
      reported: true,
    });
    expect(classifyErrorBubbleLog({ ...local, errorType: "500" }).level).toBe(
      "error",
    );
  });

  it("counts server-persisted CONTENT_FILTERED bubbles as a client operational outcome", () => {
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.CONTENT_FILTERED,
        isCreditRefusal: false,
        isLocalOnly: false,
      }),
    ).toMatchObject({
      level: "info",
      message: OperationalOutcome.CONTENT_FILTER_BUBBLE_SHOWN,
    });
    expect(
      isClientOperationalOutcome(
        OperationalOutcome.CONTENT_FILTER_BUBBLE_SHOWN,
      ),
    ).toBe(true);
  });

  it("keeps local-only CONTENT_FILTERED bubbles at warn and real stream/HTTP errors at error", () => {
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.CONTENT_FILTERED,
        isCreditRefusal: false,
        isLocalOnly: true,
      }),
    ).toMatchObject({
      level: "warn",
      message: "Chat: Error message bubble shown to user",
    });
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.STREAM_ERROR,
        isCreditRefusal: false,
        isLocalOnly: false,
      }),
    ).toMatchObject({
      level: "error",
      message: "Chat: Error message bubble shown to user",
    });
    expect(
      classifyErrorBubbleLog({
        errorType: "HTTP_ERROR",
        isCreditRefusal: false,
        isLocalOnly: true,
      }),
    ).toMatchObject({
      level: "error",
      message: "Chat: Error message bubble shown to user",
    });
  });

  it("keeps credit refusals at info on the standard bubble message", () => {
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.STREAM_ERROR,
        isCreditRefusal: true,
        isLocalOnly: false,
      }),
    ).toMatchObject({
      level: "info",
      message: "Chat: Error message bubble shown to user",
    });
  });

  it("logs expected HTTP_ERROR client failures (verified captive-portal intercepts) at info while keeping other local HTTP errors at error", () => {
    expect(
      classifyErrorBubbleLog({
        errorType: "HTTP_ERROR",
        isCreditRefusal: false,
        isLocalOnly: true,
        isExpectedClientFailure: true,
      }),
    ).toMatchObject({
      level: "info",
      message: "Chat: Error message bubble shown to user",
    });
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.STREAM_ERROR,
        isCreditRefusal: false,
        isLocalOnly: true,
        isExpectedClientFailure: true,
      }),
    ).toMatchObject({
      level: "error",
      message: "Chat: Error message bubble shown to user",
    });
  });

  it("logs local HTTP_ERROR bubbles already reported by callApi transport at info while keeping unreported and server errors at error", () => {
    expect(
      classifyErrorBubbleLog({
        errorType: "HTTP_ERROR",
        isCreditRefusal: false,
        isLocalOnly: true,
        isReportedByTransport: true,
      }),
    ).toMatchObject({
      level: "info",
      message: "Chat: Error message bubble shown to user",
    });
    expect(
      classifyErrorBubbleLog({
        errorType: "HTTP_ERROR",
        isCreditRefusal: false,
        isLocalOnly: false,
        isReportedByTransport: true,
      }),
    ).toMatchObject({
      level: "error",
      message: "Chat: Error message bubble shown to user",
    });
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.STREAM_ERROR,
        isCreditRefusal: false,
        isLocalOnly: true,
        isReportedByTransport: true,
      }),
    ).toMatchObject({
      level: "error",
      message: "Chat: Error message bubble shown to user",
    });
  });

  it("logs local HTTP_ERROR bubbles that carry a stream requestId already reported by use-ai-stream at info (prod 8uurGMsPYLOD7BAH, ssR1qFOW1WMukCNi)", () => {
    expect(
      classifyErrorBubbleLog({
        errorType: "HTTP_ERROR",
        isCreditRefusal: false,
        isLocalOnly: true,
        hasClientRequestId: true,
      }),
    ).toMatchObject({
      level: "info",
      message: "Chat: Error message bubble shown to user",
    });
    expect(
      classifyErrorBubbleLog({
        errorType: "HTTP_ERROR",
        isCreditRefusal: false,
        isLocalOnly: false,
        hasClientRequestId: true,
      }),
    ).toMatchObject({
      level: "error",
      message: "Chat: Error message bubble shown to user",
    });
  });
  it("counts a server-persisted provider account hold bubble only", () => {
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.PROVIDER_ACCOUNT_HELD,
        isCreditRefusal: false,
        isLocalOnly: false,
      }),
    ).toMatchObject({
      level: "info",
      message: OperationalOutcome.PROVIDER_HOLD_BUBBLE_SHOWN,
    });
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.PROVIDER_ACCOUNT_HELD,
        isCreditRefusal: false,
        isLocalOnly: true,
      }),
    ).toMatchObject({
      level: "error",
      message: "Chat: Error message bubble shown to user",
    });
  });

  it("counts a server-logged context-window refusal bubble, keeps other stream errors", () => {
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.STREAM_ERROR,
        isCreditRefusal: false,
        isLocalOnly: false,
        streamErrorCause: CONTEXT_REFUSAL_CAUSES.switchModel,
      }),
    ).toMatchObject({
      level: "info",
      message: OperationalOutcome.CONTEXT_REFUSAL_BUBBLE_SHOWN,
    });
    // A local-only copy has no server row behind it.
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.STREAM_ERROR,
        isCreditRefusal: false,
        isLocalOnly: true,
        streamErrorCause: CONTEXT_REFUSAL_CAUSES.splitText,
      }).level,
    ).toBe("error");
    // A provider-side "context too long" is not the pre-call refusal: the
    // server logged it as the stream error it is.
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.STREAM_ERROR,
        isCreditRefusal: false,
        isLocalOnly: false,
        streamErrorCause: "errors.contextTooLong",
      }),
    ).toMatchObject({
      level: "info",
      message: OperationalOutcome.SERVER_LOGGED_STREAM_ERROR_BUBBLE_SHOWN,
    });
  });

  it("counts a server-persisted stream error the run logged, keeps local and causeless ones (prod mgGUNQ9DPDvn8fNy)", () => {
    for (const streamErrorCause of [
      "errors.upstreamConnectionClosed",
      "errors.emptyAnswer",
      "errors.providerBusy",
      "abort:context_window_guard",
    ]) {
      expect(
        classifyErrorBubbleLog({
          errorType: StreamErrorType.STREAM_ERROR,
          isCreditRefusal: false,
          isLocalOnly: false,
          streamErrorCause,
        }),
      ).toMatchObject({
        level: "info",
        message: OperationalOutcome.SERVER_LOGGED_STREAM_ERROR_BUBBLE_SHOWN,
      });
    }
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.STREAM_ERROR,
        isCreditRefusal: false,
        isLocalOnly: true,
        streamErrorCause: "errors.upstreamConnectionClosed",
      }).level,
    ).toBe("error");
    expect(
      classifyErrorBubbleLog({
        errorType: StreamErrorType.STREAM_ERROR,
        isCreditRefusal: false,
        isLocalOnly: false,
        streamErrorCause: null,
      }).level,
    ).toBe("error");
  });
});


describe("stream error continuation", () => {
  const beforeFirstAnswer = {
    hasContinuation: true,
    followsPartialAnswer: false,
    isLocalOnly: false,
    streamErrorCause: "errors.malformedToolCall",
  };

  it("offers Continue when a persisted malformed tool call was the first output", () => {
    expect(canContinueFromError(beforeFirstAnswer)).toBe(true);
  });

  it("offers Continue when the upstream connection closed before any output", () => {
    expect(
      canContinueFromError({
        ...beforeFirstAnswer,
        streamErrorCause: "errors.upstreamConnectionClosed",
      }),
    ).toBe(true);
  });

  it("uses a saved tool result outside the error message's sequence", () => {
    const tool = { id: "tool", role: ChatMessageRole.TOOL, parentId: "assistant" };
    expect(hasSavedOutputBeforeError({ parentId: tool.id }, [], () => [tool])).toBe(true);
  });

  it("requires a continuation handler and server confirmation", () => {
    expect(canContinueFromError({ ...beforeFirstAnswer, hasContinuation: false })).toBe(false);
    expect(canContinueFromError({ ...beforeFirstAnswer, isLocalOnly: true })).toBe(false);
    expect(canContinueFromError({ ...beforeFirstAnswer, streamErrorCause: undefined })).toBe(false);
    expect(canContinueFromError({ ...beforeFirstAnswer, streamErrorCause: undefined, followsPartialAnswer: true })).toBe(true);
  });
});


describe("failed turn ancestry", () => {
  const assistant = { id: "assistant", role: ChatMessageRole.ASSISTANT, parentId: "prompt" };
  const prompt = { id: "prompt", role: ChatMessageRole.USER, parentId: null };
  const unrelated = { id: "unrelated", role: ChatMessageRole.USER, parentId: null };

  it("finds the prompt outside a grouped assistant reply", () => {
    expect(findFailedTurnUserMessage({ parentId: assistant.id }, [assistant], () => [
      unrelated, prompt,
    ])).toBe(prompt.id);
  });

  it("does not offer Retry for another branch when the exact prompt is missing", () => {
    expect(findFailedTurnUserMessage({ parentId: assistant.id }, [assistant], () => [
      unrelated,
    ])).toBeNull();
  });
});

describe("resolveErrorBubblePresentation", () => {
  it("surfaces CONTENT_FILTERED instead of HTTP 500 for provider content-policy refusals", () => {
    expect(
      resolveErrorBubblePresentation({
        errorType: StreamErrorType.CONTENT_FILTERED,
        structuredErrorCode: 500,
        reported: true,
      }),
    ).toEqual({
      isContentFiltered: true,
      displayErrorCode: StreamErrorType.CONTENT_FILTERED,
      showAutoReported: false,
    });
  });

  it("keeps HTTP status codes and auto-reported notice for real stream errors", () => {
    expect(
      resolveErrorBubblePresentation({
        errorType: StreamErrorType.STREAM_ERROR,
        structuredErrorCode: 500,
        reported: true,
      }),
    ).toEqual({
      isContentFiltered: false,
      displayErrorCode: 500,
      showAutoReported: true,
    });
  });

  it("does not claim a report when nothing was reported", () => {
    const classification = classifyErrorBubbleLog({
      errorType: StreamErrorType.STREAM_ERROR,
      isCreditRefusal: false,
      isLocalOnly: false,
      streamErrorCause: "contextRefusal.removeAttachment",
    });
    expect(
      resolveErrorBubblePresentation({
        errorType: StreamErrorType.STREAM_ERROR,
        structuredErrorCode: 400,
        reported: classification.reported,
      }).showAutoReported,
    ).toBe(false);
  });
});
