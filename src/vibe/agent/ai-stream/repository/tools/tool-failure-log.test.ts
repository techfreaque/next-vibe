import { describe, expect, it, mock } from "bun:test";
import { createHash } from "node:crypto";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { recordToolRefusal } from "next-vibe/core/route/tool-refusal-evidence";
import {
  toolCancelledResult,
  withStoppedMark,
} from "next-vibe/execute-tool/tool-cancel";
import { takeOccurrenceEvidence } from "next-vibe/logger/db-persist";
import { fingerprintFromEvidence } from "next-vibe/logger/fingerprint-evidence";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import type { ToolCall } from "../../../chat/db";
import { scopedTranslation } from "../../stream/i18n";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import {
  isStoppedToolResult,
  logToolCallFailure,
  markToolFailureLogged,
  parseToolFailureOutput,
  parseToolResultOutput,
  TOOL_CALL_FAILED,
  type ToolFailureClass,
  toolFailureClass,
  toolFailureField,
} from "./tool-failure-log";

const { t } = scopedTranslation.scopedT("en-US");

function fingerprint(meta: Record<string, string | null>): string | undefined {
  return fingerprintFromEvidence("error", null, TOOL_CALL_FAILED, [meta]);
}

function recordingLogger(): {
  logger: EndpointLogger;
  error: ReturnType<typeof mock<EndpointLogger["error"]>>;
  info: ReturnType<typeof mock<EndpointLogger["info"]>>;
} {
  const error = mock<EndpointLogger["error"]>(() => undefined);
  const info = mock<EndpointLogger["info"]>(() => undefined);
  return {
    error,
    info,
    logger: {
      isDebugEnabled: false,
      error,
      debug: () => undefined,
      info,
      warn: () => undefined,
      vibe: () => undefined,
    },
  };
}

describe("a call the person stopped", () => {
  const failure = (
    errorType: (typeof ErrorResponseTypes)[keyof typeof ErrorResponseTypes],
  ): ReturnType<typeof fail> =>
    fail({ message: t("errors.toolExecutionFailed"), errorType });
  const aborted = (reason: Error): AbortSignal => AbortSignal.abort(reason);
  const stop = new StreamAbortError(AbortReason.USER_CANCELLED);

  it("takes the cut provider request for the stop, and nothing else", () => {
    const cut = failure(ErrorResponseTypes.EXTERNAL_SERVICE_ERROR);
    expect(isStoppedToolResult(cut, aborted(stop))).toBe(true);
    // Still running, or ended by the provider: a real failure.
    expect(isStoppedToolResult(cut, new AbortController().signal)).toBe(false);
    expect(
      isStoppedToolResult(
        cut,
        aborted(new StreamAbortError(AbortReason.PROVIDER_STALL_TIMEOUT)),
      ),
    ).toBe(false);
    // Decided before the stop.
    for (const errorType of [
      ErrorResponseTypes.VALIDATION_ERROR,
      ErrorResponseTypes.PAYMENT_REQUIRED,
      ErrorResponseTypes.FORBIDDEN,
    ]) {
      expect(isStoppedToolResult(failure(errorType), aborted(stop))).toBe(
        false,
      );
    }
  });

  it("marks the stored call in every language, never a declined or failed one", () => {
    const call: ToolCall = {
      toolCallId: "call-1",
      toolName: "generate_image",
      args: {},
      status: "failed",
    };
    for (const locale of ["en-US", "de-DE", "hi-IN"] as const) {
      const error = toolCancelledResult(locale);
      expect(withStoppedMark({ ...call, error }).isStopped).toBe(true);
      expect(
        withStoppedMark({ ...call, error, isDeclined: true }).isStopped,
      ).toBeUndefined();
    }
    expect(
      withStoppedMark({
        ...call,
        error: failure(ErrorResponseTypes.EXTERNAL_SERVICE_ERROR),
      }).isStopped,
    ).toBeUndefined();
  });
});

describe("toolFailureClass", () => {
  it.each<[string, ToolFailureClass]>([
    [ErrorResponseTypes.VALIDATION_ERROR.errorKey, "model-input"],
    [ErrorResponseTypes.NOT_FOUND.errorKey, "model-input"],
    [ErrorResponseTypes.BAD_REQUEST.errorKey, "model-input"],
    [ErrorResponseTypes.PAYMENT_REQUIRED.errorKey, "credits"],
    [ErrorResponseTypes.FORBIDDEN.errorKey, "access"],
    [ErrorResponseTypes.CONSENT_REQUIRED.errorKey, "access"],
    [ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey, "provider"],
    [ErrorResponseTypes.INTERNAL_ERROR.errorKey, "system"],
  ])("%s is %s", (errorKey, expected) => {
    expect(toolFailureClass(errorKey)).toBe(expected);
  });
});

describe("toolFailureField", () => {
  it("names schema fields, never values", () => {
    expect(
      toolFailureField(
        "Invalid request data: Validation failed (1 error): • fileUrl: Expected an absolute URL",
      ),
    ).toBe("fileUrl");
    expect(toolFailureField("Tool error: input: input.url: required")).toBe(
      "url",
    );
    expect(
      toolFailureField("Tool error: Unknown key 'oldContent' in arguments."),
    ).toBe("unknown-field");
    expect(
      toolFailureField(
        'Tool error: input: input is empty. fetch-url needs url. Send {"toolName":"fetch-url","input":{"url":...}}',
      ),
    ).toBe("empty-input");
    expect(toolFailureField('Text not found: "my private note"')).toBe(
      undefined,
    );
  });
});

describe("logToolCallFailure", () => {
  it("names the dispatch mode and ignores a stop in any locale", () => {
    const { logger, error } = recordingLogger();
    const call = {
      logger,
      toolName: "execute-tool",
      targetToolName: "run_code",
      model: "glm-5.3-uncensored",
      callbackMode: "wakeUp",
    } as const;
    logToolCallFailure({
      ...call,
      toolCallId: "stopped",
      error: fail({
        message: scopedTranslation.scopedT("pl-PL").t("errors.userDeclinedTool"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
    });
    expect(error).not.toHaveBeenCalled();
    logToolCallFailure({
      ...call,
      toolCallId: "failed",
      error: fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    });
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      targetToolName: "run_code",
      callbackMode: "wakeUp",
    });
  });

  const base = {
    toolName: "describe_image",
    targetToolName: undefined,
    model: "glm-5.3-uncensored",
  };

  it("counts preflight wallet refusals and keeps settlement failures as errors", () => {
    const { logger, info, error } = recordingLogger();
    const refusal = fail({
      message: t("errors.toolExecutionError"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
    logToolCallFailure({
      ...base,
      logger,
      toolCallId: "before-dispatch",
      error: withRouteFailureSource(refusal, "credit-precheck"),
    });
    logToolCallFailure({
      ...base,
      logger,
      toolCallId: "after-dispatch",
      error: withRouteFailureSource(refusal, "credit-settlement"),
    });
    expect(info).toHaveBeenCalledTimes(1);
    expect(info.mock.calls[0]?.[0]).toBe(OperationalOutcome.TOOL_OUT_OF_CREDITS_REFUSED);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0]?.[0]).toBe(TOOL_CALL_FAILED);
  });

  it("counts expected consent refusals as an operational outcome instead of an error", () => {
    const { logger, info, error } = recordingLogger();
    logToolCallFailure({
      toolName: "execute-tool",
      targetToolName: "generate_image",
      model: "gpt-6.1-terra",
      logger,
      toolCallId: "consent-gate",
      error: fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.CONSENT_REQUIRED,
        expected: true,
      }),
    });
    expect(info).toHaveBeenCalledTimes(1);
    expect(info.mock.calls[0]?.[0]).toBe(OperationalOutcome.TOOL_CONSENT_REFUSED);
    expect(info.mock.calls[0]?.[1]).toMatchObject({
      toolName: "execute-tool",
      targetToolName: "generate_image",
      errorKey: ErrorResponseTypes.CONSENT_REQUIRED.errorKey,
      failureClass: "access",
    });
    expect(error).not.toHaveBeenCalled();
  });

  it("counts saveTo robots.txt refusals as operational outcomes (prod 2AJewBlt)", () => {
    const { logger, error, info } = recordingLogger();
    const refusal = withRouteFailureSource(
      fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      }),
      "handler-result",
      "fetch-save-robots-disallowed",
      { status: null, bodyBytes: null },
    );
    logToolCallFailure({
      ...base,
      toolName: "execute-tool",
      targetToolName: "fetch-url-content",
      logger,
      toolCallId: `call-${crypto.randomUUID()}`,
      error: refusal,
    });
    expect(info).toHaveBeenCalledTimes(1);
    expect(info.mock.calls[0]?.[0]).toBe(
      OperationalOutcome.FETCH_ROBOTS_DISALLOWED,
    );
    expect(info.mock.calls[0]?.[1]).toMatchObject({
      toolName: "execute-tool",
      targetToolName: "fetch-url-content",
      denialCode: "fetch-save-robots-disallowed",
    });
    expect(error).not.toHaveBeenCalled();
  });

  it("writes one error row per call with the grouping fields", () => {
    const { logger, error } = recordingLogger();
    const toolCallId = `call-${crypto.randomUUID()}`;
    logToolCallFailure({
      ...base,
      logger,
      toolCallId,
      error: fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
    });
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0]?.[0]).toBe(TOOL_CALL_FAILED);
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      toolName: "describe_image",
      errorKey: ErrorResponseTypes.VALIDATION_ERROR.errorKey,
      failureClass: "model-input",
    });
    const report = error.mock.calls[0]?.[1];
    if (report === undefined) {
      expect.unreachable("fixture error must log a report");
      return;
    }
    const { meta, evidence } = takeOccurrenceEvidence([report]);
    expect(evidence).toMatchObject({
      toolCallTag: createHash("sha256").update(toolCallId).digest("base64url").slice(0, 12),
      messageDigest: expect.stringMatching(/^[0-9a-f]{8}$/),
      model: base.model,
    });
    expect(JSON.stringify(meta)).not.toContain("occurrenceEvidence");
    expect(JSON.stringify(report)).not.toContain(toolCallId);
  });

  it("describes the whole envelope of a wrapper call that names no tool", () => {
    const { logger, error } = recordingLogger();
    logToolCallFailure({
      ...base,
      logger,
      toolName: "execute-tool",
      targetToolName: undefined,
      toolCallId: `call-${crypto.randomUUID()}`,
      args: { query: "secret words", maxResults: 5 },
      error: fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
    });
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      toolName: "execute-tool",
      targetToolName: null,
      argumentStructure: "record(2)[number,string]",
    });
  });

  it("retains a failed wrapped call's argument types without keys or values", () => {
    const { logger, error } = recordingLogger();
    logToolCallFailure({
      ...base,
      logger,
      toolName: "execute-tool",
      targetToolName: "describe_video",
      toolCallId: `call-${crypto.randomUUID()}`,
      args: {
        toolName: "describe_video",
        input: {
          fileUrl: "https://example.test/secret.mp4",
          privateKeyName: [{ otherPrivateKey: "secret value" }],
        },
      },
      error: fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    });
    const metadata = error.mock.calls[0]?.[1];
    expect(metadata).toMatchObject({
      occurrenceEvidence: {
        argumentStructure: "record(2)[array(1)[record],string]",
        referenceFormat: "absolute-url",
      },
    });
    expect(JSON.stringify(metadata)).not.toMatch(/secret|[Pp]rivateKey/);
  });

  it("keeps an in-process refusal's denial code and evidence (prod rrsUaiaP)", () => {
    const { logger, error } = recordingLogger();
    // No HTTP request behind this logger: the AI loop runs tools in-process.
    const refusal = withRouteFailureSource(
      fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      }),
      "handler-result",
      "image-reference-unavailable",
      { referenceFailure: "not-owned", storedFilesShown: 0 },
    );
    const toolResult = parseToolResultOutput(refusal);
    expect(toolResult).not.toBe(refusal);
    const parsed = toolResult && typeof toolResult === "object"
      ? parseToolFailureOutput(toolResult)
      : undefined;
    if (!parsed) {
      expect.unreachable("fixture error must parse");
      return;
    }
    logToolCallFailure({
      ...base,
      targetToolName: "generate_image",
      toolName: "execute-tool",
      logger,
      toolCallId: `call-${crypto.randomUUID()}`,
      error: parsed,
    });
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      denialCode: "image-reference-unavailable",
      denialEvidence: { referenceFailure: "not-owned", storedFilesShown: 0 },
    });
    const report = error.mock.calls[0]?.[1];
    expect(takeOccurrenceEvidence(report === undefined ? [] : [report]).evidence)
      .toMatchObject({
        toolName: "execute-tool",
        targetToolName: "generate_image",
        errorKey: ErrorResponseTypes.NOT_FOUND.errorKey,
        denialCode: "image-reference-unavailable",
      });
    expect(JSON.stringify(parsed)).not.toContain("image-reference-unavailable");
  });

  it.each(["local-wait", "non-local-dispatch", "resolve-dispatch"] as const)(
    "keeps the %s stage of an AI wrapper not-found result",
    (dispatch) => {
      const { logger, error } = recordingLogger();
      const refusal = fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
      recordToolRefusal(refusal, {
        toolName: "cortex-write",
        dispatch,
        isPublic: false,
        platform: Platform.AI,
      });
      const output = parseToolResultOutput(refusal);
      const parsed = output && typeof output === "object"
        ? parseToolFailureOutput(output)
        : undefined;
      if (!parsed) {
        expect.unreachable("fixture error must parse");
        return;
      }
      logToolCallFailure({
        ...base,
        targetToolName: "cortex-write",
        toolName: "execute-tool",
        logger,
        toolCallId: `call-${crypto.randomUUID()}`,
        error: parsed,
      });
      expect(error.mock.calls[0]?.[1]).toMatchObject({
        failureClass: "model-input",
        dispatchStage: dispatch,
        occurrenceEvidence: expect.objectContaining({ dispatchStage: dispatch }),
      });
      expect(parsed).toEqual(refusal);
    },
  );

  it("keeps what each call's refusal measured, without its texts", () => {
    const { logger, error } = recordingLogger();
    const parsed = parseToolFailureOutput(
      withRouteFailureSource(
        fail({
          message: t("errors.toolExecutionError"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "cortex-edit-text-not-found",
        {
          reason: "no-filename-match",
          findLines: 7,
          hasClosestMatch: true,
          path: "/documents/secret.md",
        },
      ),
    );
    if (!parsed) {
      expect.unreachable("fixture error must parse");
      return;
    }
    logToolCallFailure({
      ...base,
      logger,
      toolName: "cortex-edit",
      toolCallId: `call-${crypto.randomUUID()}`,
      error: parsed,
    });
    const { evidence } = takeOccurrenceEvidence([error.mock.calls[0]?.[1] ?? {}]);
    expect(evidence).toMatchObject({
      denialCode: "cortex-edit-text-not-found",
      reason: "no-filename-match",
      findLines: 7,
      hasClosestMatch: true,
    });
    expect(JSON.stringify(evidence)).not.toContain("secret");
  });

  it("keeps a catalog miss's lookup and syntax evidence without its tool name", () => {
    const { logger, error } = recordingLogger();
    const refusal = withRouteFailureSource(
      fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
      }),
      "handler-result",
      "tool-route-not-in-local-catalog",
      {
        requestedToolTag: "0123456789abcdef",
        requestedToolLength: 20,
        lookupSource: "generated-registry",
        requestedToolHasWhitespace: false,
        requestedToolHasBrace: true,
        closestTools: ["user-me"],
      },
    );
    logToolCallFailure({
      ...base,
      logger,
      toolName: "fixture-unknown-tool",
      targetToolName: undefined,
      toolCallId: `call-${crypto.randomUUID()}`,
      error: refusal,
    });
    const report = error.mock.calls[0]?.[1];
    expect(takeOccurrenceEvidence(report === undefined ? [] : [report]).evidence)
      .toMatchObject({
        toolName: "[unrecognized]",
        requestedToolTag: "0123456789abcdef",
        requestedToolLength: 20,
        lookupSource: "generated-registry",
        requestedToolHasWhitespace: false,
        requestedToolHasBrace: true,
        catalogCandidateCount: 1,
      });
    expect(JSON.stringify(report)).not.toContain("fixture-unknown-tool");
  });

  it("classifies a typed media content denial as a provider decision", () => {
    const { logger, error } = recordingLogger();
    const refusal = withRouteFailureSource(
      fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      }),
      "handler-result",
      "sound-effect-provider-content-rejected",
      { apiProvider: "venice-ai" },
    );
    logToolCallFailure({
      ...base,
      toolName: "execute-tool",
      targetToolName: "generate_sound_effect",
      logger,
      toolCallId: `call-${crypto.randomUUID()}`,
      error: refusal,
    });
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      failureClass: "provider",
      denialCode: "sound-effect-provider-content-rejected",
      denialEvidence: { apiProvider: "venice-ai" },
    });
  });

  it.each([
    { denialCode: "video-provider-content-rejected", reported: true },
    { denialCode: "video-provider-content-rejected", reported: false },
    { denialCode: "sound-effect-provider-content-rejected", reported: true },
    { denialCode: "sound-effect-provider-content-rejected", reported: false },
    { denialCode: "aimlapi-video-account-policy", reported: true },
    { denialCode: "aimlapi-video-account-policy", reported: false },
    { denialCode: "aimlapi-image-account-policy", reported: true },
    { denialCode: "aimlapi-image-account-policy", reported: false },
  ])(
    "keeps one $denialCode report through tool result parsing (reported: $reported)",
    ({ denialCode, reported }) => {
      const { logger, error } = recordingLogger();
      const refusal = withRouteFailureSource(
        fail({
          message: t("errors.toolExecutionError"),
          errorType:
            denialCode.startsWith("aimlapi-")
              ? ErrorResponseTypes.EXTERNAL_SERVICE_ERROR
              : ErrorResponseTypes.BAD_REQUEST,
        }),
        "handler-result",
        denialCode,
      );
      if (reported) {
        markHttpRefusalReported(refusal);
      }
      const output = parseToolResultOutput(refusal);
      const parsed = output && typeof output === "object"
        ? parseToolFailureOutput(output)
        : undefined;
      if (!parsed) {
        expect.unreachable("fixture error must parse");
        return;
      }
      logToolCallFailure({
        ...base,
        logger,
        toolName: "execute-tool",
        targetToolName:
          denialCode === "sound-effect-provider-content-rejected"
            ? "generate_sound_effect"
            : denialCode === "aimlapi-image-account-policy"
              ? "generate_image"
              : "generate_video",
        toolCallId: `call-${crypto.randomUUID()}`,
        error: parsed,
      });
      expect(error).toHaveBeenCalledTimes(reported ? 0 : 1);
    },
  );

  it("attributes an empty file download to the target response", () => {
    const { logger, error } = recordingLogger();
    logToolCallFailure({
      ...base,
      toolName: "execute-tool",
      targetToolName: "fetch-url",
      logger,
      toolCallId: `call-${crypto.randomUUID()}`,
      error: withRouteFailureSource(
        fail({
          message: t("errors.toolExecutionError"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        }),
        "handler-result",
        "fetch-save-empty",
        { status: 200, bodyBytes: 0 },
      ),
    });
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      failureClass: "provider",
      denialCode: "fetch-save-empty",
      denialEvidence: { status: 200, bodyBytes: 0 },
    });
  });

  it("skips a call whose own row a layer marked", () => {
    const { logger, error } = recordingLogger();
    const toolCallId = `call-${crypto.randomUUID()}`;
    markToolFailureLogged(toolCallId);
    logToolCallFailure({
      ...base,
      logger,
      toolCallId: `${toolCallId}::dup1`,
      error: fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    });
    expect(error).not.toHaveBeenCalled();
  });

  it("uses the native Cortex Edit group for the same wrapped handler refusal", () => {
    const native = {
      toolName: "cortex-edit",
      targetToolName: null,
      errorKey: ErrorResponseTypes.NOT_FOUND.errorKey,
      field: null,
      denialCode: "cortex-edit-text-not-found",
    };
    const wrapped = { ...native, toolName: "execute-tool", targetToolName: "cortex-edit" };
    const primary = fingerprint(native);
    expect(primary).toBeDefined();
    expect(fingerprint(wrapped)).toBe(primary);
    const missingFile = { ...native, denialCode: "cortex-edit-target-not-found" };
    expect(fingerprint({ ...wrapped, denialCode: missingFile.denialCode })).toBe(fingerprint(missingFile));
    expect(fingerprint(missingFile)).not.toBe(primary);
    expect(fingerprint({ ...wrapped, denialCode: null })).not.toBe(fingerprint({ ...native, denialCode: null }));
  });

  it("groups by tool and error class, not by model or message", () => {
    const sample = {
      toolName: "generate_image",
      targetToolName: null,
      errorKey: ErrorResponseTypes.PAYMENT_REQUIRED.errorKey,
      field: null,
      denialCode: null,
    };
    const first = fingerprint({ ...sample, model: "glm-5.3-uncensored" });
    expect(first).toBeDefined();
    expect(fingerprint({ ...sample, model: "kimi-k3.1-pro" })).toBe(first);
    expect(fingerprint({ ...sample, toolName: "run_code" })).not.toBe(first);
  });
});
