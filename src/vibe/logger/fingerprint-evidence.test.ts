import { expect, it } from "bun:test";

import { MESSAGE_GIVEN_BACK } from "./error-monitor/client-log/constants";
import { fingerprintFromEvidence } from "./fingerprint-evidence";

it("groups sandbox restrictions by cause while retaining separate module failures", () => {
  const message = "[RunCode] The sandbox lacks what a script needed";
  const first = {
    gap: "thread",
    toolMessageTag: "per-call-first",
    imports: { knownModules: ["threading"], otherModuleCount: 0 },
  };
  const second = {
    gap: "thread",
    toolMessageTag: "per-call-second",
    imports: { knownModules: ["io", "time"], otherModuleCount: 3 },
  };
  const thread = fingerprintFromEvidence("error", null, message, [first]);

  expect(thread).toBeDefined();
  expect(fingerprintFromEvidence("error", null, message, [second])).toBe(
    thread,
  );
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...second, gap: "process" },
    ]),
  ).not.toBe(thread);

  const moduleGap = { ...first, gap: "module" };
  const missingPdf = { knownMissingModule: "pypdf", missingImportScope: "root" };
  const moduleGroup = fingerprintFromEvidence(
    "error", null, message, [moduleGap], missingPdf,
  );
  expect(moduleGroup).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...second, gap: "module" },
    ], { ...missingPdf, loaderReportedRootName: false }),
  ).toBe(moduleGroup);
  expect(
    fingerprintFromEvidence("error", null, message, [moduleGap], {
      ...missingPdf,
      knownMissingModule: "PIL",
    }),
  ).not.toBe(moduleGroup);
  expect(
    fingerprintFromEvidence("error", null, message, [moduleGap], {
      ...missingPdf,
      missingImportScope: "submodule",
    }),
  ).not.toBe(moduleGroup);
});

it("groups messages given back by whether our hub still answered", () => {
  const group = (sample: Record<string, string | number>): string | undefined =>
    fingerprintFromEvidence("error", null, `[client] ${MESSAGE_GIVEN_BACK}`, [
      { operation: "send", ...sample },
    ]);
  const dead = group({ questionsAnswered: 0, waitedMs: 121_982, route: "/a" });
  expect(dead).toBeDefined();
  expect(
    group({ questionsAnswered: 0, waitedMs: 213_004, lostWriteAttempts: 1 }),
  ).toBe(dead);
  const answered = group({ questionsAnswered: 3 });
  expect(answered).not.toBe(dead);
  expect(group({ questionsAnswered: 31 })).toBe(answered);
});

it.each(["DescribeVideo", "DescribeAudio"])(
  "groups %s HTTP 413s by serving route despite different supplier text",
  (tool) => {
    const message = `[${tool}] Vision model failed`;
    const level = tool === "DescribeVideo" ? "warn" : "error";
    const failure = {
      error: "Request payload is too large.",
      visionAttempt: {
        apiProvider: "openrouter",
        providerModel:
          tool === "DescribeVideo"
            ? "qwen/qwen3.8-flash"
            : "xiaomi/mimo-v2.6-flash",
        upstreamStatus: 413,
        requestId: "req_first",
      },
    };
    const key = fingerprintFromEvidence(level, null, message, [failure]);
    expect(key).toBeDefined();
    expect(
      fingerprintFromEvidence(level, null, message, [
        {
          ...failure,
          error: "Upstream rejected the request size.",
          inlineVideo: { inputBytes: 123_456, submittedBytes: 20_000 },
          visionAttempt: { ...failure.visionAttempt, requestId: "req_second" },
        },
      ]),
    ).toBe(key);
    expect(
      fingerprintFromEvidence(level, null, message, [
        {
          ...failure,
          visionAttempt: {
            ...failure.visionAttempt,
            providerModel: "other-model",
          },
        },
      ]),
    ).not.toBe(key);
    expect(
      fingerprintFromEvidence(level, null, message, [
        {
          ...failure,
          visionAttempt: { ...failure.visionAttempt, upstreamStatus: 403 },
        },
      ]),
    ).toBeUndefined();
    expect(
      fingerprintFromEvidence(
        "warn",
        null,
        "[DescribeVideo] Frames Vision model failed",
        [failure],
      ),
    ).toBeUndefined();
  },
);

it("groups empty vision frame output limits by provider model and finish", () => {
  const message = "[DescribeVideo] Frames Vision model failed";
  const attempt = {
    apiProvider: "openrouter",
    providerModel: "qwen/qwen3.8-flash",
    outputEmpty: true,
    finishReason: "length",
    requestId: "gen-first",
  };
  const key = fingerprintFromEvidence("error", null, message, [
    { visionAttempt: attempt },
  ]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        visionAttempt: {
          ...attempt,
          requestId: "gen-second",
          outputTokens: 2000,
        },
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        visionAttempt: { ...attempt, providerModel: "other-model" },
      },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        visionAttempt: {
          ...attempt,
          finishReason: "other",
          rawFinishReason: "length",
        },
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        visionAttempt: { ...attempt, finishReason: "error" },
      },
    ]),
  ).toBeUndefined();
});

it("keeps wrapped and native Cortex filename misses in one group", () => {
  const message = "[AI Tool] Tool call failed";
  const refusal = {
    errorKey: "errorTypes.not_found",
    denialCode: "cortex-read-target-not-found",
    denialEvidence: { reason: "no-filename-match", candidateCount: 0 },
  };
  const native = { ...refusal, toolName: "cortex-read" };
  const wrapped = {
    ...refusal,
    toolName: "execute-tool",
    targetToolName: "cortex-read",
  };
  const nativeKey = fingerprintFromEvidence("error", null, message, [native]);
  expect(nativeKey).toBeDefined();
  expect(fingerprintFromEvidence("error", null, message, [wrapped])).toBe(
    nativeKey,
  );
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...wrapped,
        denialEvidence: { reason: "candidate-paths", candidateCount: 2 },
      },
    ]),
  ).not.toBe(nativeKey);
});

it("groups the same empty download across the Fetch URL aliases", () => {
  const message = "[AI Tool] Tool call failed";
  const refusal = {
    toolName: "execute-tool",
    errorKey: "errorTypes.bad_request",
    denialCode: "fetch-save-empty",
    denialEvidence: { status: 200, bodyBytes: 0 },
  };
  const fingerprint = (targetToolName: string) =>
    fingerprintFromEvidence("error", null, message, [
      { ...refusal, targetToolName },
    ]);
  const shortAlias = fingerprint("fetch-url");
  expect(shortAlias).toBeDefined();
  expect(fingerprint("fetch-url-content")).toBe(shortAlias);
  expect(fingerprint("fetch")).toBe(shortAlias);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...refusal,
        targetToolName: "fetch-url-content",
        denialCode: "fetch-target-own-instance-url",
      },
    ]),
  ).not.toBe(shortAlias);
});

it("groups the same reference compatibility refusal across image call forms", () => {
  const message = "[AI Tool] Tool call failed";
  const refusal = {
    errorKey: "errorTypes.bad_request",
    denialCode: "image-model-does-not-accept-reference",
    denialEvidence: { model: "z-image-base" },
  };
  const native = { ...refusal, toolName: "generate_image" };
  const wrapped = {
    ...refusal,
    toolName: "execute-tool",
    targetToolName: "generate_image",
  };

  const nativeKey = fingerprintFromEvidence("error", null, message, [native]);
  expect(nativeKey).toBeDefined();
  expect(fingerprintFromEvidence("error", null, message, [wrapped])).toBe(
    nativeKey,
  );
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...refusal,
        toolName: "[unrecognized]",
      },
    ]),
  ).toBe(nativeKey);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...refusal,
        toolName: "[unrecognized]",
        denialEvidence: {},
      },
    ]),
  ).not.toBe(nativeKey);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...wrapped,
        denialCode: "image-reference-download-failed",
      },
    ]),
  ).not.toBe(nativeKey);
});

it("groups slow replacement waits across serving models", () => {
  const fingerprint = (
    model: string,
    providerModel: string,
    requestId: string,
  ) =>
    fingerprintFromEvidence(
      "warn",
      null,
      "[AI Stream] Slow upstream wait: nano-gpt",
      [
        {
          model,
          slowPhase: "provider-first-output",
          slowTurnTiming: {
            slowAttemptIndex: 1,
            providerAttempts: [
              { index: 0, apiProvider: "nano-gpt", providerModel: model },
              { index: 1, apiProvider: "nano-gpt", providerModel, requestId },
            ],
          },
        },
      ],
    );

  const key = fingerprint("chat-one", "served-one", "request-one");
  expect(key).toBeDefined();
  expect(fingerprint("chat-two", "served-one", "request-two")).toBe(key);
  expect(fingerprint("chat-two", "served-two", "request-two")).toBe(key);
});

it("groups one wait once, whichever phase crossed the limit", () => {
  const fingerprint = (slowPhase: string) =>
    fingerprintFromEvidence(
      "warn",
      null,
      "[AI Stream] Slow upstream wait: nano-gpt",
      [
        {
          slowPhase,
          slowTurnTiming: {
            providerAttempts: [
              {
                index: 0,
                apiProvider: "nano-gpt",
                providerModel: "served-one",
              },
            ],
          },
        },
      ],
    );
  const firstOutput = fingerprint("provider-first-output");
  expect(firstOutput).toBeDefined();
  expect(fingerprint("provider-first-byte")).toBe(firstOutput);
  expect(fingerprint("provider-response-headers")).toBe(firstOutput);
  const pause = fingerprint("provider-output-gap");
  expect(fingerprint("provider-body-read")).toBe(pause);
  expect(pause).not.toBe(firstOutput);
  expect(fingerprint("provider-request-failed")).not.toBe(firstOutput);
  expect(fingerprint("provider-stream")).not.toBe(pause);
});

it("groups slow summary requests by vendor, before and inside a turn", () => {
  const fingerprint = (
    slowPhase: string,
    model: string,
    providerModel: string,
    apiProvider = "nano-gpt",
  ) =>
    fingerprintFromEvidence(
      "warn",
      null,
      `[AI Stream] Slow upstream wait: ${apiProvider}`,
      [
        {
          model,
          slowPhase,
          slowTurnTiming: {
            runId: `run-${model}`,
            compactionProvider: { apiProvider, providerModel },
          },
        },
      ],
    );

  const key = fingerprint("compaction", "chat-one", "summary-one");
  expect(key).toBeDefined();
  expect(fingerprint("step-compaction", "chat-two", "summary-one")).toBe(key);
  expect(fingerprint("compaction", "chat-one", "summary-two")).toBe(key);
  expect(fingerprint("provider-stream", "chat-one", "summary-one")).not.toBe(
    key,
  );
  expect(
    fingerprint("compaction", "chat-one", "summary-one", "venice-ai"),
  ).not.toBe(key);
});

it("groups slow image bridges by operation across serving models", () => {
  const message = "[AI Stream] Slow upstream wait: nano-gpt";
  const fingerprint = (model: string, bridgeModel: string, phase: string) =>
    fingerprintFromEvidence("warn", null, message, [
      {
        model,
        slowPhase: phase,
        slowCause: phase === "attachmentBridge" ? "image" : "describe_image",
        slowTurnTiming: {
          attachmentBridgeCalls: [
            {
              providerReceipts: [{ provider: "nano-gpt", model: bridgeModel }],
            },
            { providerReceipts: [{ provider: "nano-gpt", model }] },
          ],
          mediaTool: {
            attempts: [{ provider: "nano-gpt", model: bridgeModel }],
          },
        },
      },
    ]);

  const key = fingerprint("chat-one", "vision-one", "attachmentBridge");
  expect(key).toBeDefined();
  expect(fingerprint("chat-two", "vision-one", "attachmentBridge")).toBe(key);
  expect(fingerprint("chat-two", "vision-two", "attachmentBridge")).toBe(key);
  const toolKey = fingerprint("chat-one", "vision-one", "tool-execution");
  expect(toolKey).toBeDefined();
  expect(fingerprint("chat-two", "vision-one", "tool-execution")).toBe(toolKey);
  expect(toolKey).not.toBe(key);
  expect(
    fingerprint("chat-one", "vision-one", "provider-first-output"),
  ).not.toBe(key);
});

it("groups equivalent Caddy response failures across transports and hosts", () => {
  const message = "[client] Caddy incomplete response (stream error)";
  const peer = {
    reportedBy: "node-one",
    hostRuntimeReceipt: {
      responsePhase: "reading",
      edgeHop: "peer-relay-in",
      requestClass: "rsc-navigation",
      edgeRequestId: "first",
    },
  };
  const direct = {
    reportedBy: "node-two",
    hostRuntimeReceipt: {
      responsePhase: "reading",
      edgeHop: "public-edge",
      requestClass: "media-range",
      edgeRequestId: "second",
    },
  };
  const key = fingerprintFromEvidence("warn", null, message, [peer]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      direct,
      { appReceipt: "found", appCompleted: false },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        hostRuntimeReceipt: { responsePhase: "writing" },
      },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence(
      "warn",
      null,
      message.replace("stream error", "eof"),
      [direct],
    ),
  ).not.toBe(key);
});

it("groups proven relay writer closures while keeping upstream failures separate", () => {
  const fingerprint = (
    reason: string,
    responsePhase: string,
    downstreamWriterClosed: boolean,
  ) =>
    fingerprintFromEvidence(
      "warn",
      null,
      `[client] Caddy incomplete response (${reason})`,
      [
        {
          hostRuntimeReceipt: {
            responsePhase,
            downstreamWriterClosed,
            edgeHop: "internal-loopback",
          },
        },
      ],
    );
  const key = fingerprint("broken pipe", "writing", true);
  expect(key).toBeDefined();
  expect(fingerprint("stream closed", "writing", true)).toBe(key);
  expect(fingerprint("connection reset by peer", "writing", true)).toBe(key);
  expect(fingerprint("broken pipe", "reading", false)).not.toBe(key);
  expect(fingerprint("timeout", "writing", false)).not.toBe(key);
});

it("groups older public writer reports without folding admission or upstream failures into them", () => {
  const fingerprint = (
    reason: string,
    httpProtocol: string,
    responsePhase = "writing",
    requestClass = "page",
  ) =>
    fingerprintFromEvidence(
      "warn",
      null,
      `[client] Caddy incomplete response (${reason})`,
      [
        {
          hostRuntimeReceipt: {
            edgeHop: "public-edge",
            responsePhase,
            httpProtocol,
            requestClass,
          },
        },
      ],
    );
  const key = fingerprint("stream closed", "HTTP/2.0");
  expect(key).toBeDefined();
  expect(fingerprint("broken pipe", "HTTP/1.1")).toBe(key);
  expect(fingerprint("client disconnected", "HTTP/2.0")).toBe(key);
  expect(fingerprint("stream closed", "HTTP/3.0")).not.toBe(key);
  expect(fingerprint("timeout", "HTTP/2.0")).not.toBe(key);
  expect(fingerprint("broken pipe", "HTTP/1.1", "reading")).not.toBe(key);
  expect(
    fingerprint("broken pipe", "HTTP/1.1", "writing", "admission-probe"),
  ).not.toBe(key);
  expect(
    fingerprint("context canceled", "HTTP/1.1", "reading", "admission-probe"),
  ).not.toBe(fingerprint("context canceled", "HTTP/1.1", "reading"));
});

it("groups an exhausted task budget across guard phases but keeps projected refusals separate", () => {
  const evidence = {
    scope: "enums.budgetScope.task",
    capKey: "*",
    enforcementPhase: "after-billed-step",
    taskId: "fixture-task",
    spent: 105,
    cap: 100,
  };
  const message =
    '[TaskWatchdog] budget: task cap "*" reached: 105 of 100 credits';
  const key = fingerprintFromEvidence("error", null, message, [evidence]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message.replace("105", "119.2"), [
      { ...evidence, spent: 119.2, overCapCredits: 19.2 },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...evidence, enforcementPhase: "before-model-dispatch" },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence(
      "error",
      null,
      '[TaskWatchdog] budget: task cap "*" has no room for the next step',
      [{ ...evidence, spent: 99, enforcementPhase: "before-model-dispatch" }],
    ),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...evidence, taskId: "another-fixture-task" },
    ]),
  ).not.toBe(key);
});

it("groups task duration breaches across runs and guard phases", () => {
  const sample = {
    taskName: "ai-run",
    taskId: "first-run",
    checkPhase: "before-model-dispatch",
    limit: "duration",
    maxDurationMs: 900_000,
  };
  const message = "[TaskWatchdog] timeout: Ran 927s, limit 900s";
  const key = fingerprintFromEvidence("error", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message.replace("927", "928"), [
      { ...sample, taskId: "second-run", checkPhase: "after-billed-step" },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, maxDurationMs: 960_000 },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, taskName: "different-route" },
    ]),
  ).not.toBe(key);
  expect(fingerprintFromEvidence("error", null, message, [])).toBeUndefined();
});

it("groups speech provider incidents by provider and failure class while preserving severity", () => {
  const sample = {
    provider: "NanoGPT",
    providerFailureClass: "upstream-timeout",
  };
  const upstream = "[TTS] Gateway speech API error";
  const key = fingerprintFromEvidence("error", null, upstream, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence(
      "error",
      null,
      "[TTS] Gateway speech API network error",
      [
        {
          ...sample,
          model: "voice-b",
          attempts: 2,
          requestId: "fixture-request",
        },
      ],
    ),
  ).toBe(key);
  expect(fingerprintFromEvidence("warn", null, upstream, [sample])).not.toBe(
    key,
  );
  expect(
    fingerprintFromEvidence("error", null, upstream, [
      { ...sample, providerFailureClass: "daily-quota" },
    ]),
  ).not.toBe(key);
});

it("keeps provider account spend caps together without folding in other stream failures", () => {
  const sample = {
    apiProvider: "nano-gpt",
    providerModel: "model-a",
    providerErrorKey: "errors.providerBusy",
    providerError: 'HTTP 429: {"error":{"code":"api_key_usd_limit"}}',
  };
  const key = fingerprintFromEvidence(
    "error",
    "AI_NoOutputGeneratedError",
    "Stream error: no output",
    [sample],
  );
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence(
      "error",
      "AI_APICallError",
      "Stream error: upstream rejected",
      [
        {
          ...sample,
          providerModel: "model-b",
          providerErrorKey: "errors.providerCreditsUnavailable",
        },
      ],
    ),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, "Stream error", [
      { ...sample, providerError: "HTTP 429" },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, "Stream error", [
      { ...sample, databaseFailure: { code: "08006" } },
    ]),
  ).toBeUndefined();
});

it("keeps ModelsLab submit refusals and failed jobs as distinct groups", () => {
  const message = "[ModelsLab Image] Generation failed after retry";
  const submit = { stage: "submit", code: "provider_error" };
  const poll = {
    stage: "poll",
    status: "failed",
    message: "Request failed, try new API call",
  };
  const key = fingerprintFromEvidence("error", null, message, [
    { attempts: [{ ...submit, httpStatus: 400 }], requestId: "one" },
  ]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { attempts: [{ ...submit, httpStatus: 422 }], requestId: "two" },
    ]),
  ).toBe(key);
  const pollKey = fingerprintFromEvidence("error", null, message, [
    { attempts: [poll] },
  ]);
  expect(pollKey).toBeDefined();
  expect(pollKey).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        attempts: [{ ...poll, message: "unknown native error" }],
      },
    ]),
  ).toBeUndefined();
});

it("groups transcription API key cap errors across legacy and typed samples", () => {
  const key = fingerprintFromEvidence(
    "error",
    null,
    "[STT] Transcription API error",
    [
      {
        target: "nanoGPT",
        status: 429,
        upstreamErrorCode: "api_key_usd_limit",
        fileSize: 64,
      },
    ],
  );
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, "[STT] Transcription API error", [
      {
        target: "nanoGPT",
        status: 429,
        error: '{"error":{"code":"api_key_usd_limit"}}',
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, "[STT] Transcription API error", [
      {
        target: "nanoGPT",
        status: 429,
        upstreamErrorCode: "rate_limit_exceeded",
      },
    ]),
  ).toBeUndefined();
});

it("groups content-filter outcomes across provider requests", () => {
  const message = "[AI Stream] Provider content filter triggered";
  const sample = {
    apiProvider: "openrouter",
    providerModel: "provider/model",
    providerNativeFinishReason: "content_filter",
    emptyStream: true,
    terminalFilterEvidence: { upstreamProvider: "provider", inputTokens: 10 },
  };
  const key = fingerprintFromEvidence("warn", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...sample,
        providerRequestIds: "different-request",
        terminalFilterEvidence: {
          ...sample.terminalFilterEvidence,
          inputTokens: 200,
        },
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...sample, emptyStream: false },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...sample, terminalFilterEvidence: { upstreamProvider: "other" } },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...sample, providerError: "Unclassified provider error" },
    ]),
  ).toBeUndefined();
  // A route that names no serving host groups by the route (NanoGPT Claude).
  const unnamed = {
    ...sample,
    apiProvider: "nano-gpt",
    terminalFilterEvidence: { upstreamProvider: null, inputTokens: 13_994 },
  };
  const unnamedKey = fingerprintFromEvidence("warn", null, message, [unnamed]);
  expect(unnamedKey).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...unnamed,
        terminalFilterEvidence: { upstreamProvider: null, inputTokens: 7_190 },
      },
    ]),
  ).toBe(unnamedKey);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        apiProvider: unnamed.apiProvider,
        providerModel: unnamed.providerModel,
        providerNativeFinishReason: unnamed.providerNativeFinishReason,
        emptyStream: unnamed.emptyStream,
      },
    ]),
  ).toBeUndefined();
});

it("groups parent recovery by lookup, write phase and fallback outcome", () => {
  const message =
    "createTextMessage: parent not found, using last committed message";
  const sample = {
    parentLookup: "missing",
    threadMessageCount: 6,
    threadRootFolderId: "private",
    threadStreamingState: "streaming",
    resolvedParentId: "parent-1",
    lastCommittedRole: "tool",
    streamFailureEvidence: {
      threadRunActive: true,
      writePhase: "first-content",
      sequencePresent: true,
      priorLandedWrites: 4,
    },
  };
  const key = fingerprintFromEvidence("warn", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...sample,
        threadMessageCount: 50,
        resolvedParentId: "parent-2",
        streamFailureEvidence: {
          ...sample.streamFailureEvidence,
          priorLandedWrites: 32,
        },
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...sample, parentLookup: "belongs-to-other-thread" },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...sample, resolvedParentId: null },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...sample,
        streamFailureEvidence: {
          ...sample.streamFailureEvidence,
          priorLandedWrites: 0,
        },
      },
    ]),
  ).not.toBe(key);
});

it("uses the endpoint and native error for a disconnected proxy body read", () => {
  const message = "[Proxy] Failed to read request body";
  const sample = {
    method: "POST",
    path: "/api/en-US/threads/38516ae7-868b-49da-b2c8-f3692aa1c073/messages",
    error: "Could not read request body",
    clientDisconnected: true,
    contentLength: "3500",
  };
  const key = fingerprintFromEvidence("error", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        path: "/api/de-DE/threads/623c618c-d9c6-40ea-9710-d4abfc180baf/messages",
        contentLength: "15",
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, path: "/api/en-US/threads" },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, clientDisconnected: false },
    ]),
  ).toBeUndefined();
});

it("groups upstream stream failures by provider, model, host and cause", () => {
  const message = "[OpenRouter] Upstream reported busy mid-stream";
  const sample = {
    model: "qwen/qwen3.8-flash",
    host: "Alibaba",
    upstreamFailureKind: "upstream-timeout",
    providerRequestId: "gen-original",
    recovered: false,
    retryBlockedBy: "cannot-replace-forwarded-output",
  };
  const fingerprint = fingerprintFromEvidence("error", null, message, [sample]);

  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        providerRequestId: "gen-another",
        recovered: true,
        retryBlockedBy: null,
      },
    ]),
  ).toBe(fingerprint);
  for (const change of [
    { model: "deepseek/deepseek-v4.1-flash-1017" },
    { host: "AnotherHost" },
    { upstreamFailureKind: "upstream-busy" },
  ]) {
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...sample, ...change },
      ]),
    ).not.toBe(fingerprint);
  }
  expect(
    fingerprintFromEvidence(
      "error",
      null,
      "[NanoGPT] Upstream reported busy mid-stream",
      [sample],
    ),
  ).not.toBe(fingerprint);
});

it("groups an empty answer to tool results by model and route, not request", () => {
  const message = "[NanoGPT] Upstream returned no answer to tool results";
  const sample = {
    model: "google/gemini-4-argon",
    host: null,
    upstreamFailureKind: "empty-final-step",
    providerRequestId: "req-a",
    attemptElapsedMs: 55_000,
    recovered: true,
  };
  const fingerprint = fingerprintFromEvidence("error", null, message, [sample]);
  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        providerRequestId: "req-b",
        attemptElapsedMs: 900,
        recovered: false,
      },
    ]),
  ).toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, model: "openai/gpt-6.1-terra" },
    ]),
  ).not.toBe(fingerprint);
});

it("keeps historical OpenUncensored read stalls with the interrupted stream group", () => {
  const busy = "[OpenUncensored] Upstream reported busy mid-stream";
  const interrupted =
    "[OpenUncensored] Upstream reported an interrupted stream";
  const retryBlockedBy = "attempt-already-retried";
  const key = fingerprintFromEvidence("warn", null, interrupted, [
    { upstreamReason: "errors.upstreamConnectionClosed", retryBlockedBy },
  ]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, busy, [
      { upstreamMessage: "stream stalled (ReadTimeout)", retryBlockedBy },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, busy, [
      { upstreamMessage: "provider overloaded", retryBlockedBy },
    ]),
  ).toBeUndefined();
});

it("groups empty replies by the presented and upstream outcomes", () => {
  const message = "[AI Stream] Turn ended without answer text";
  const streamFailureEvidence = {
    presentedErrorKey: "errors.upstreamConnectionClosed",
    providerFailureKey: "errors.upstreamConnectionClosed",
    errorMessageId: "first-message",
  };
  const sample = {
    apiProvider: "openuncensored",
    finishReason: "error",
    streamFailureEvidence,
  };
  const key = fingerprintFromEvidence("warn", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...sample,
        streamFailureEvidence: {
          ...streamFailureEvidence,
          errorMessageId: "another-message",
        },
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...sample,
        streamFailureEvidence: {
          ...streamFailureEvidence,
          presentedErrorKey: "errors.providerBusy",
        },
      },
    ]),
  ).not.toBe(key);
});

it("groups a route that ended without an answer by route, not by thread", () => {
  const message = "[AI Stream] Route ended the turn without an answer";
  const sample = {
    apiProvider: "venice-ai",
    providerModel: "obliteratus-kimi-k3-1-pro",
    threadId: "first-thread",
  };
  const key = fingerprintFromEvidence("error", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, threadId: "second-thread", reasoningTokens: 40 },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, providerModel: "glm-5-3-flash-uncensored" },
    ]),
  ).not.toBe(key);
});

it("keeps cache repair and an already absent message separate", () => {
  const message =
    "[client] Delete message: not found, removing from local cache";
  const present = {
    cachedRow: "present",
    cachedRole: "user",
    cachedIsLeaf: false,
    messageSource: "server",
    errorKey: "errorTypes.not_found",
  };
  const key = fingerprintFromEvidence("warn", null, message, [present]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...present, messageId: "next-message", cachedAgeMs: 48003 },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...present, cachedRow: "absent", cachedRole: null, cachedIsLeaf: null },
    ]),
  ).not.toBe(key);
});

it("groups audio chunk failures by playback path, source and media outcome", () => {
  const message = "[client] TTS: Chunk 1 playback error";
  const sample = { failureKind: "decode", mediaErrorCode: 3, srcKind: "http" };
  const key = fingerprintFromEvidence("error", "Error", message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence(
      "error",
      "e",
      "[client] TTS: Chunk 3 playback error",
      [{ ...sample, chunkIndex: 2 }],
    ),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", "Error", message, [
      { ...sample, srcKind: "data" },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence(
      "error",
      "Error",
      "[client] TTS: Failed to play chunk 1",
      [sample],
    ),
  ).not.toBe(key);
});

it("keeps one non-JSON response group per HTTP and proxy outcome", () => {
  const message = "[client] callApi: non-JSON response";
  const sample = {
    endpoint: "vibe/agent/ai-stream/stream/POST",
    status: 200,
    contentType: "text/html; charset=utf-8",
    responseType: "basic",
    hasVibeCors: false,
    haUpstreamObserved: false,
    contentLength: "561",
  };
  const key = fingerprintFromEvidence("error", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        contentLength: "610",
        requestId: "another-attempt",
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        proxyTimingStage: "upstream-timeout",
        status: 504,
      },
    ]),
  ).not.toBe(key);
});

it("groups chat rollback reports by failed stage and keeps the response class", () => {
  const message = "[client] Stream failed - reverting optimistic new thread";
  const failure = {
    stage: "non-api-response",
    errorKey: "errorTypes.http_error",
  };
  const key = fingerprintFromEvidence("warn", null, message, [failure]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...failure,
        model: "another-model",
        attachmentCount: 2,
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...failure,
        stage: "server-rejection",
      },
    ]),
  ).not.toBe(key);
});

it("groups a stream rejection independently of the browser wrapper class", () => {
  const message = "[client] Stream request rejected by server";
  const failure = {
    errorKey: "errorTypes.external_service_error",
    operation: "send",
  };
  const key = fingerprintFromEvidence("error", "ApiError", message, [failure]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", "e", message, [
      {
        ...failure,
        threadId: "another-thread",
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", "ApiError", message, [
      {
        ...failure,
        errorKey: "errorTypes.forbidden",
      },
    ]),
  ).not.toBe(key);
});

it("keeps remote wait expirations with the tool across calls and instances", () => {
  const message =
    "[RouteExecute] Remote inline wait timed out — auto-upgrading to wakeUp";
  const key = fingerprintFromEvidence("warn", null, message, [
    {
      toolName: "system-prompt-debug",
      callId: "first",
      instanceId: "first-peer",
    },
  ]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        toolName: "system-prompt-debug",
        callId: "another",
        instanceId: "other-peer",
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        toolName: "cortex-exec",
      },
    ]),
  ).not.toBe(key);
});

it("groups actual cost fallback warnings by provider route and missing evidence", () => {
  const message =
    "[AI Stream] Upstream cost missing for step - billing fallback price";
  const missingUsage = {
    apiProvider: "uncensored-ai",
    providerModel: "fixture",
    upstreamCostEvidence: "usage-missing",
  };
  const key = fingerprintFromEvidence("warn", null, message, [missingUsage]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...missingUsage, outputTokens: 200 },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...missingUsage, apiProvider: "nano-gpt" },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...missingUsage, upstreamCostEvidence: "cost-null" },
    ]),
  ).not.toBe(key);
});

it("groups the NanoGPT key quota across models and keeps API and edge limits distinct", () => {
  const message = "[NanoGPT] API Error";
  const quota = {
    status: 429,
    upstreamResponseKind: "api",
    upstreamErrorCode: "api_key_usd_limit",
    model: "kimi",
  };
  const key = fingerprintFromEvidence("error", null, message, [quota]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...quota,
        model: "deepseek",
        rateLimitEvidence: { retryDelayMs: 68000 },
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...quota, upstreamErrorCode: "rate_limit_exceeded" },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { status: 429, upstreamResponseKind: "edge-html", model: "kimi" },
    ]),
  ).not.toBe(key);
});

it("groups a coded NanoGPT request rejection by route, not by request id or count", () => {
  const message = "[NanoGPT] API Error";
  const body = (images: number, requestId: string): string =>
    `{"error":{"message":"This request includes ${images} image inputs. A maximum of 10 image inputs is allowed per request.","type":"invalid_request_error","param":"messages","code":"image_input_limit_exceeded","request_id":"${requestId}"}}`;
  const sample = {
    status: 400,
    model: "obliteratus/kimi-k3.1-pro-obliterated",
    body: body(18, "req_a"),
  };
  const key = fingerprintFromEvidence("error", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, body: body(35, "req_b") },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, model: "other" },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        body: '{"error":{"message":"No available route for this model supports remote image URLs.","code":"unsupported_parameter"}}',
      },
    ]),
  ).not.toBe(key);
});

it.each(["empty_response", "malformed_tool_call"])(
  "groups NanoGPT %s across models and keeps other 502s distinct",
  (code) => {
    const message = "[NanoGPT] API Error";
    const sample = {
      status: 502,
      upstreamErrorCode: code,
      model: "fixture",
    };
    const key = fingerprintFromEvidence("error", null, message, [sample]);
    expect(key).toBeDefined();
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...sample, recovered: true },
      ]),
    ).toBe(key);
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...sample, model: "other" },
      ]),
    ).toBe(key);
    expect(
      fingerprintFromEvidence("error", null, message, [
        { status: 502, model: sample.model },
      ]),
    ).not.toBe(key);
    expect(
      fingerprintFromEvidence("error", null, message, [
        {
          ...sample,
          upstreamErrorCode:
            code === "empty_response"
              ? "malformed_tool_call"
              : "empty_response",
        },
      ]),
    ).not.toBe(key);
  },
);

it("groups the same NanoGPT malformed-call failure before and during a stream", () => {
  const key = fingerprintFromEvidence("error", null, "[NanoGPT] API Error", [
    { status: 502, upstreamErrorCode: "malformed_tool_call", model: "first" },
  ]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence(
      "error",
      null,
      "[NanoGPT] Upstream reported a malformed tool call",
      [
        {
          model: "second",
          upstreamFailureKind: "malformed-tool-call",
          upstreamErrorCode: "malformed_tool_call",
          upstreamReason: "errors.malformedToolCall",
        },
      ],
    ),
  ).toBe(key);
});

it("groups supplier HTTP failures by provider and status across serving models", () => {
  const message = "[NanoGPT] API Error";
  const key = fingerprintFromEvidence("error", null, message, [
    { status: 503, model: "deepseek", upstreamErrorCode: "all_fallbacks_failed" },
  ]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { status: 503, model: "glm", recovered: true },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [{ status: 502 }]),
  ).not.toBe(key);
  const venice = fingerprintFromEvidence("error", null, "[Venice.ai] API Error", [
    { status: 503, model: "deepseek" },
  ]);
  expect(venice).toBeDefined();
  expect(venice).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, "[Venice.ai] API Error", [
      { status: 503, model: "glm", recovered: true },
    ]),
  ).toBe(venice);
});

it("keeps a leadless WebSocket retry in the first attempt group", () => {
  const message = "[WS] Rejected upgrade - no lead id (cookie or query)";
  const initial = {
    identityMode: "browser",
    originRelation: "public-app",
    leadCookieState: "absent",
    leadQueryState: "absent",
    sessionCookieState: "absent",
    hasQueryToken: false,
    clientRetry: false,
  };
  const key = fingerprintFromEvidence("warn", null, message, [initial]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...initial, clientRetry: true, clientAborted: true },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...initial, identityMode: "verified-crawler" },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...initial, leadCookieState: "malformed" },
    ]),
  ).not.toBe(key);
});

it("groups slow turn samples by the phase that consumed the time", () => {
  const message = "[AI Stream] Slow turn phase";
  const first = { slowPhase: "provider-stream", model: "kimi" };
  const key = fingerprintFromEvidence("warn", null, message, [first]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...first, model: "glm", slowTurnTiming: { slowPhaseMs: 13000 } },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...first, slowPhase: "tool-execution" },
    ]),
  ).not.toBe(key);
  // An upstream embedding wait never shares a row with our own prompt reads.
  const prompt = { slowPhase: "systemPrompt", model: "glm" };
  const embedWait = fingerprintFromEvidence("warn", null, message, [
    { ...prompt, slowCause: "message-embed-wait" },
  ]);
  expect(embedWait).toBeDefined();
  expect(fingerprintFromEvidence("warn", null, message, [prompt])).not.toBe(
    embedWait,
  );
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...prompt, model: "kimi", slowCause: "message-embed-wait" },
    ]),
  ).toBe(embedWait);
});

it("groups failed header waits by their actual supplier and transport kind", () => {
  const message = "[AI Stream] Slow turn phase";
  const fp = (
    apiProvider: string,
    nativeErrorCode: string,
    requestId: string,
    aborted = false,
  ): string | undefined =>
    fingerprintFromEvidence("warn", null, message, [
      {
        slowPhase: "provider-request-failed",
        provider: "replacement",
        slowTurnTiming: {
          slowAttemptIndex: 1,
          providerAttempts: [
            {
              index: 1,
              apiProvider,
              requestId,
              transportFailure: { nativeErrorCode, aborted },
            },
            {
              index: 2,
              apiProvider: "replacement",
              requestId: "replacement-request",
            },
          ],
        },
      },
    ]);

  const reset = fp("openuncensored", "ECONNRESET", "fixture-1");
  expect(reset).toBeDefined();
  expect(fp("openuncensored", "ECONNRESET", "fixture-2")).toBe(reset);
  expect(fp("nano-gpt", "ECONNRESET", "fixture-1")).not.toBe(reset);
  expect(fp("openuncensored", "ETIMEDOUT", "fixture-1")).not.toBe(reset);
  expect(fp("openuncensored", "ECONNRESET", "fixture-1", true)).not.toBe(reset);
});

it("keeps high-volume tool fingerprints stable across samples", () => {
  const scraper = "Fetch URL error";
  const local = {
    failureStage: "html-conversion",
    failureKind: "worker-failed",
  };
  const first = fingerprintFromEvidence("error", null, scraper, [
    { ...local, targetHost: "first.test", requestedPathTag: "1" },
  ]);
  expect(first).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, scraper, [
      { ...local, targetHost: "second.test", requestedPathTag: "2" },
    ]),
  ).toBe(first);
  expect(
    fingerprintFromEvidence("error", null, scraper, [
      { ...local, failureKind: "parser-failed" },
    ]),
  ).not.toBe(first);

  const image = "[OpenRouter Image] API error";
  const outage = fingerprintFromEvidence("error", null, image, [
    { failureKind: "outage", status: 502, model: "first" },
  ]);
  expect(outage).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, image, [
      {
        failureKind: "outage",
        status: 502,
        providerErrorCode: 502,
        model: "second",
        providerJobId: "next",
      },
    ]),
  ).toBe(outage);
  expect(
    fingerprintFromEvidence("error", null, image, [
      { failureKind: "outage", status: 429 },
    ]),
  ).not.toBe(outage);
});

it("keeps direct robots waits and binary file refusals attributable", () => {
  const fingerprint = (
    failureKind: string,
    directLane: { phase?: string; contentType?: string },
  ): ReturnType<typeof fingerprintFromEvidence> =>
    fingerprintFromEvidence("error", null, "Fetch URL error", [
      { failureStage: "direct-fetch", failureKind, directLane },
    ]);

  const robotsWait = fingerprint("deadline", { phase: "robots-request" });
  expect(robotsWait).toBeDefined();
  expect(fingerprint("deadline", { phase: "robots-body" })).not.toBe(
    robotsWait,
  );
  expect(fingerprint("deadline", { phase: "target-request" })).not.toBe(
    robotsWait,
  );
  const image = fingerprint("unsupported-content-type", {
    contentType: "image/png",
  });
  expect(image).toBeDefined();
  expect(
    fingerprint("unsupported-content-type", { contentType: "image/jpeg" }),
  ).toBe(image);
  expect(
    fingerprint("unsupported-content-type", { contentType: "application/zip" }),
  ).not.toBe(image);
});

it("groups tool-call JSON parse failures by parser stage, not by offset or markup", () => {
  const message = "Failed to parse tool calls JSON";
  const failure = {
    parserError:
      "Expected ',' or ']' after array element in JSON at position 206",
    parserStage: "structural-repair",
    parserFailureKind: "unexpected-token",
    parserErrorOffset: 206,
    startsWithArray: true,
    endsWithArray: true,
    rawTail: "first markup",
  };
  const hash = fingerprintFromEvidence("error", null, message, [failure]);
  expect(hash).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...failure,
        parserError:
          "Expected double-quoted property name in JSON at position 28",
        parserErrorOffset: 28,
        rawTail: "second markup",
      },
    ]),
  ).toBe(hash);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...failure, parserFailureKind: "unterminated-string" },
    ]),
  ).not.toBe(hash);
  const venice = fingerprintFromEvidence("error", null, message, [
    failure,
    { provider: "Venice.ai", providerRequestId: "fixture-request-1" },
  ]);
  expect(venice).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      failure,
      { provider: "Venice.ai", providerRequestId: "fixture-request-2" },
    ]),
  ).toBe(venice);
  expect(
    fingerprintFromEvidence("error", null, message, [
      failure,
      { provider: "UncensoredAI", providerRequestId: "fixture-request-1" },
    ]),
  ).not.toBe(venice);
});

it("groups unparsed tool-call markup by shape, not by model or size", () => {
  const message = "[Venice.ai] Tool-call markup did not parse";
  const markup = {
    model: "venice-uncensored-1-2",
    parseStage: "incomplete-block",
    markupBodyKind: "array",
    finishReason: "stop",
    hasJsonNameField: true,
    hasJsonArgumentsField: true,
    containsNamedCall: false,
    hasCodeFence: false,
    markupChars: 231,
    visibleOutputChars: 13,
  };
  const hash = fingerprintFromEvidence("warn", null, message, [markup]);
  expect(hash).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...markup,
        model: "qwen-3-6-plus",
        markupChars: 257,
        visibleOutputChars: 0,
      },
    ]),
  ).toBe(hash);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...markup, parseStage: "closed-block-rejected" },
    ]),
  ).not.toBe(hash);
});

it("groups invalid model tool arguments by rejected field class, not by model", () => {
  const args = "[AI Stream] Invalid model tool arguments";
  const fingerprint = (fields: Record<string, string>): string | undefined =>
    fingerprintFromEvidence("warn", null, args, [fields]);
  const target = {
    toolName: "execute-tool",
    targetToolName: "cortex-read",
    issueKind: "target-input-rejected",
    validationCause: "unknown-field",
  };
  const unknown = fingerprint({
    ...target,
    model: "glm-5.3",
    modelFamily: "glm",
  });
  expect(unknown).toBeDefined();
  expect(
    fingerprint({ ...target, model: "kimi-k3", modelFamily: "kimi" }),
  ).toBe(unknown);
  expect(fingerprint({ ...target, targetToolName: "cortex-list" })).not.toBe(
    unknown,
  );
  expect(fingerprint({ ...target, validationCause: "missing:path" })).not.toBe(
    unknown,
  );

  const envelope = {
    toolName: "execute-tool",
    issueKind: "wrapper-input-empty",
    modelFamily: "glm",
  };
  const empty = fingerprint({ ...envelope, targetToolName: "generate_image" });
  expect(empty).toBeDefined();
  expect(
    fingerprint({
      ...envelope,
      targetToolName: "thread-messages",
      modelFamily: "qwen",
    }),
  ).toBe(empty);
  expect(
    fingerprint({ ...envelope, issueKind: "wrapper-input-not-object" }),
  ).not.toBe(empty);
});

it("groups the same invalid image reference across native and wrapped calls", () => {
  const message = "[AI Stream] Invalid model tool arguments";
  const reference = {
    toolName: "generate_image",
    issueKind: "arguments-rejected",
    validationCause: "refused",
    toolValidationTurnEvidence: { mediaReferenceFormat: "other-text" },
  };
  const wrapped = {
    ...reference,
    toolName: "execute-tool",
    targetToolName: "generate_image",
    issueKind: "target-input-rejected",
    toolValidationTurnEvidence: {
      ...reference.toolValidationTurnEvidence,
      wrappedTargetRemote: false,
    },
  };
  const fingerprint = (
    row: typeof reference | typeof wrapped,
  ): string | undefined =>
    fingerprintFromEvidence("error", null, message, [row]);
  const nativeFingerprint = fingerprint(reference);
  expect(nativeFingerprint).toBeDefined();
  expect(fingerprint(wrapped)).toBe(nativeFingerprint);
  expect(
    fingerprint({
      ...wrapped,
      toolValidationTurnEvidence: {
        ...wrapped.toolValidationTurnEvidence,
        mediaReferenceFormat: "absolute-url",
      },
    }),
  ).not.toBe(nativeFingerprint);
  expect(
    fingerprint({
      ...wrapped,
      toolValidationTurnEvidence: {
        ...wrapped.toolValidationTurnEvidence,
        wrappedTargetRemote: true,
      },
    }),
  ).not.toBe(nativeFingerprint);
  expect(
    fingerprint({ ...reference, validationCause: "unknown-field" }),
  ).not.toBe(nativeFingerprint);
});

it("groups loopback hub errors by signal and failure without splitting on connections", () => {
  const message = "[KeyedRemoteSignal] hub WS error";
  const legacy = {
    channel: "user/lead/ws-endpoint/tool-control/call-one",
    error: "WebSocket connection to '[hub URL]' failed: Failed to connect",
    everOpened: false,
    drainRequested: false,
  };
  const current = {
    ...legacy,
    channel: "user/another-lead/ws-endpoint/tool-control/call-two",
    signalEvent: "tool-control",
    hubFailurePhase: "handshake",
    hubFailureKind: "connect-failed",
    hubRequestId: "different-request",
    processUptimeMs: 20000,
  };
  const hash = fingerprintFromEvidence("warn", null, message, [legacy]);
  expect(hash).toBeDefined();
  expect(fingerprintFromEvidence("warn", null, message, [current])).toBe(hash);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...current, hubFailureKind: "http-401" },
    ]),
  ).not.toBe(hash);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...current, signalEvent: "stream-control" },
    ]),
  ).not.toBe(hash);
});

it("groups the same extension failure across extension IDs and keeps different causes apart", () => {
  const extensionMessage =
    "[client] Uncaught error [browser-extension: chrome-extension://";
  const fingerprint = (id: string, detail: string): string | undefined =>
    fingerprintFromEvidence(
      "error",
      null,
      `${extensionMessage}${id}]: ${detail}`,
      [
        {
          errorSource: "browser-extension",
          extensionScheme: "chrome-extension",
        },
      ],
    );
  const failure = "Cannot read properties of undefined (reading 'onMessage')";
  expect(fingerprint("first", failure)).toBeDefined();
  expect(fingerprint("first", failure)).toBe(fingerprint("second", failure));
  expect(fingerprint("first", failure)).not.toBe(
    fingerprint("first", "Extension context invalidated"),
  );
});

it("keeps proven X iOS CONFIG injection in its own error group", () => {
  const message = "[client] Uncaught error: Can't find variable: CONFIG";
  const base = {
    errorSource: "injected-global",
    injectedGlobal: "CONFIG",
    injectedBy: "WebKit user script",
  };
  const x = { ...base, injectedBy: "X iOS embedded browser user script" };
  const fingerprint = fingerprintFromEvidence(
    "error",
    "ReferenceError",
    message,
    [x],
  );

  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("error", "ReferenceError", message, [
      { ...x, documentNavigationPath: "/es-ES/story" },
    ]),
  ).toBe(fingerprint);
  const generic = fingerprintFromEvidence("error", "ReferenceError", message, [
    base,
  ]);
  expect(generic).not.toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", "ReferenceError", message, [
      { ...base, embeddedBrowser: "x-ios" },
    ]),
  ).toBe(generic);
});

it("groups Brave's confirmed reader variants apart from Firefox-compatible reports", () => {
  const reader = {
    errorSource: "injected-global",
    injectedGlobal: "__firefox__",
    injectedBy: "Brave for iOS reader script",
  };
  const fingerprint = fingerprintFromEvidence(
    "error",
    "TypeError",
    "[client] Uncaught error: undefined is not an object (evaluating 'window.__firefox__.reader')",
    [reader],
  );
  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence(
      "error",
      "ReferenceError",
      "[client] Uncaught error: Can't find variable: __firefox__",
      [reader],
    ),
  ).toBe(fingerprint);
  expect(
    fingerprintFromEvidence(
      "error",
      "ReferenceError",
      "[client] Uncaught error: Can't find variable: __firefox__",
      [
        {
          ...reader,
          injectedBy: "Brave for iOS (Firefox-compatible reader global)",
        },
      ],
    ),
  ).not.toBe(fingerprint);
});

it("keeps Chrome iOS translator stages attributable at the recorded severity", () => {
  const message =
    "[client] Uncaught error [third-party-script: Google Translate for Chrome iOS]: ra";
  const translation = {
    errorSource: "third-party-script",
    chromeIosTranslationFailure: "startup",
  };
  const key = fingerprintFromEvidence("error", "Error", message, [translation]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", "Error", message, [
      { ...translation, route: "/fr-FR/story" },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", "Error", message, [
      { ...translation, chromeIosTranslationFailure: "recursion" },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("warn", "Error", message, [translation]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", "Error", message, [
      { errorSource: "third-party-script" },
    ]),
  ).not.toBe(key);
  const htmlRejection = {
    ...translation,
    chromeIosTranslationFailure: "translate-html-request",
  };
  const htmlKey = fingerprintFromEvidence("error", "Error", message, [
    htmlRejection,
  ]);
  expect(htmlKey).toBeDefined();
  expect(htmlKey).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", "Error", message, [
      { ...htmlRejection, route: "/en-US/story" },
    ]),
  ).toBe(htmlKey);
});

it("groups the injected translator stylesheet independently of app styles", () => {
  const message = "[client] Resource failed to load: <link>";
  const evidence = {
    tag: "link",
    resourceOwner: "Google Translate",
    resourceFailureKind: "no-resource-timing",
    resourceOrigin: "cross-origin",
    foreignElement: true,
  };
  const key = fingerprintFromEvidence("warn", null, message, [evidence]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...evidence, resource: "https://www.gstatic.com/fixture.css" },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...evidence, resourceOwner: null },
    ]),
  ).not.toBe(key);
});

it("keeps a later event-loop stall from replacing an early sample", () => {
  const message = "[EventLoop] Elevated lag";
  const evidence = {
    schedulerEvidence: "no-dominant-scheduler-counter",
    profileEvidence: "streak-outside-stall",
  };
  const withoutUptime = fingerprintFromEvidence("warn", null, message, [
    evidence,
  ]);
  const fingerprintAt = (uptime: number): string | undefined =>
    fingerprintFromEvidence("warn", null, message, [{ ...evidence, uptime }]);

  expect(withoutUptime).toBeDefined();
  expect(fingerprintAt(21)).toBe(withoutUptime);
  expect(fingerprintAt(1288)).not.toBe(withoutUptime);
  expect(fingerprintAt(1288)).toBe(fingerprintAt(3362));
});

it("keeps unaligned cron profiles from replacing confirmed timer stacks", () => {
  const message =
    "[EventLoop] Stall profiled in a window with cron bookkeeping";
  const fingerprintAt = (
    samples: number,
    delayMs: number,
    possibleSamples: number,
  ): string | undefined =>
    fingerprintFromEvidence("warn", null, message, [
      { timerAlignedStall: { samples, delayMs, possibleSamples } },
    ]);

  const confirmed = fingerprintAt(6, 140, 14);
  const unaligned = fingerprintAt(0, 75, 5);
  expect(confirmed).toBeDefined();
  expect(unaligned).toBeDefined();
  expect(unaligned).not.toBe(confirmed);
  expect(fingerprintAt(18, 320, 27)).toBe(confirmed);
  expect(fingerprintAt(0, 120, 21)).toBe(unaligned);
  expect(
    fingerprintFromEvidence("warn", null, message, [{ streakMs: 300 }]),
  ).toBeUndefined();
});

it("keeps token counts and request timing out of OpenUncensored attempt groups", () => {
  const message =
    "[OpenUncensored] Chat attempt billed from estimated usage or tariff";
  const evidence = {
    model: "glm-5.3-uncensored",
    hostPriceStatus: "router-name-unlisted",
    estimatedInput: false,
    estimatedOutput: false,
    endedBy: "body",
  };
  const fingerprint = fingerprintFromEvidence("warn", null, message, [
    evidence,
  ]);
  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...evidence,
        reportedOutputTokens: 756,
        upstreamCostUsd: 0.03914,
        toolOutput: true,
        startedAt: "2026-12-01T17:34:36Z",
      },
    ]),
  ).toBe(fingerprint);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...evidence,
        hostPriceStatus: "found",
        estimatedOutput: true,
      },
    ]),
  ).not.toBe(fingerprint);
});

it("groups OpenUncensored step estimates by model and the metering failure", () => {
  const message =
    "[AI Stream] OpenUncensored host tariff unavailable - billing listed route";
  const evidence = {
    model: "glm-5.3-uncensored",
    upstreamCostEvidence: "catalog-unavailable",
  };
  const fingerprint = fingerprintFromEvidence("warn", null, message, [
    evidence,
  ]);
  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...evidence,
        missingHost: "openuncensored",
        completedStep: true,
        reportedUsage: { finishReason: "tool-calls", inputTokens: 8377 },
      },
    ]),
  ).toBe(fingerprint);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...evidence,
        upstreamCostEvidence: "router-name-unlisted",
      },
    ]),
  ).not.toBe(fingerprint);
});

it("groups an IndexedDB failure across keys while keeping the failing stage", () => {
  const message = "[client] [storage] indexedDB.get failed";
  const evidence = {
    platform: "web",
    indexedDbStage: "open-request",
    errorName: "UnknownError",
    errorMessage: "Internal error.",
  };
  const fingerprint = fingerprintFromEvidence("warn", null, message, [
    evidence,
  ]);
  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...evidence,
        route: "/en/threads",
        key: "editable-draft",
        fallbackValueFound: true,
        indexedDbOpenRetried: true,
      },
    ]),
  ).toBe(fingerprint);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...evidence,
        indexedDbStage: "read-request",
      },
    ]),
  ).not.toBe(fingerprint);
});

it("groups refused WebSocket upgrades by shape, not by request, retry link or timing", () => {
  const message = "[WS] Authenticated upgrade failed";
  const first = {
    status: 426,
    requestId: "cbce5c02-e105-4646-906d-652eb5e5d8cc",
    clientRetry: false,
    authElapsedMs: 0,
    handshakeElapsedMs: 0,
    browserHandshake: true,
    requestedChannel: false,
    socketAuthSource: "guest",
  };
  const retry = {
    ...first,
    requestId: "822140ff-f60c-4c15-a5cd-aee3cbfe493c",
    firstDropRequestId: "cbce5c02-e105-4646-906d-652eb5e5d8cc",
    clientRetry: true,
    authElapsedMs: 38,
    handshakeElapsedMs: 39,
  };
  const hash = fingerprintFromEvidence("warn", null, message, [first]);
  expect(hash).toBeDefined();
  expect(fingerprintFromEvidence("warn", null, message, [retry])).toBe(hash);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...first, socketAuthSource: "browser-session" },
    ]),
  ).not.toBe(hash);
});

it("groups scraper recovery after a failed request-mode attempt", () => {
  const message = "Fetch URL recovered via scraper browser mode";
  const evidence = {
    provider: "scrappey",
    phases: [
      { mode: "request", ok: false, failureStage: "proxy-headers" },
      { mode: "browser", ok: true },
    ],
  };
  const fingerprint = fingerprintFromEvidence("warn", null, message, [
    evidence,
  ]);
  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...evidence, elapsedMs: 28_000, requestedPathTag: "another-path" },
    ]),
  ).toBe(fingerprint);
});

it("groups the same tool permission decision across whitelist snapshots", () => {
  const message = "[RouteExecute] execute-tool denied by permission cascade";
  const evidence = {
    reason: "not_in_whitelist",
    targetAlias: "[unrecognized]",
    targetLookupFailed: true,
    callerPlatform: "ai",
    callerRoles: ["customer", "public"],
    rootFolderId: "private",
    isPublic: false,
    headless: false,
    hasFavorite: false,
    hasSkill: true,
    folderDeniesTarget: false,
  };
  const one = fingerprintFromEvidence("warn", null, message, [
    { ...evidence, toolName: "fabricated-one", whitelistSize: 20 },
  ]);
  expect(one).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...evidence,
        toolName: "fabricated-two",
        whitelistSize: 164,
        callerRoles: ["public", "customer"],
      },
    ]),
  ).toBe(one);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...evidence, targetAlias: "cortex-read", targetLookupFailed: false },
    ]),
  ).not.toBe(one);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...evidence, reason: "denied_by_folder" },
    ]),
  ).not.toBe(one);
});

it("groups a denied microphone prompt across devices with the same permission evidence", () => {
  const message = "[client] STT: Microphone stream unavailable";
  const evidence = {
    errorName: "NotAllowedError",
    operation: "startRecording",
    permissionState: "prompt",
    promptDismissed: true,
    isSecureContext: true,
    isEmbeddedDocument: false,
    hasMediaDevices: true,
    platform: "web",
  };
  const one = fingerprintFromEvidence("warn", null, message, [
    { ...evidence, audioInputCount: 1, durationMs: 200 },
  ]);
  expect(one).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...evidence, audioInputCount: 2, durationMs: 500 },
    ]),
  ).toBe(one);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...evidence, permissionState: "denied", promptDismissed: false },
    ]),
  ).not.toBe(one);
});

it("groups guest lead deadlines by operation, outcome and failing phase across requests", () => {
  const message = "Anonymous lead lookup failed in middleware";
  const evidence = {
    driverFailure: "Guest lead database deadline exceeded",
    stage: "lookup",
    databaseDeadlinePhase: "checkout",
    status: 503,
    method: "GET",
    flight: false,
    fetchMode: "navigate",
  };
  const group = fingerprintFromEvidence(
    "error",
    "GuestLeadDatabaseDeadlineError",
    message,
    [{ ...evidence, path: "/en-US/path-one", leadCheckoutWaiting: 15 }],
  );
  expect(group).toBeDefined();
  expect(
    fingerprintFromEvidence(
      "error",
      "GuestLeadDatabaseDeadlineError",
      message,
      [{ ...evidence, path: "/de-DE/path-two", leadCheckoutWaiting: 80 }],
    ),
  ).toBe(group);
  expect(
    fingerprintFromEvidence(
      "error",
      "GuestLeadDatabaseDeadlineError",
      message,
      [
        {
          ...evidence,
          status: 200,
          method: "HEAD",
          flight: true,
          fetchMode: "cors",
        },
      ],
    ),
  ).toBe(group);
  const created = fingerprintFromEvidence(
    "error",
    "GuestLeadDatabaseDeadlineError",
    "Anonymous lead creation failed in middleware",
    [{ ...evidence, stage: "provision" }],
  );
  const served = fingerprintFromEvidence(
    "error",
    "GuestLeadDatabaseDeadlineError",
    "Anonymous lead lookup failed in middleware, request served with the lead it already had",
    [{ ...evidence, status: 200 }],
  );
  expect(created).toBeDefined();
  expect(served).toBeDefined();
  expect(new Set([group, created, served]).size).toBe(3);
  expect(
    fingerprintFromEvidence(
      "error",
      "GuestLeadDatabaseDeadlineError",
      "Guest attribution failed in middleware",
      [{ ...evidence, attributionPhase: "record-touch" }],
    ),
  ).not.toBe(group);
  expect(
    fingerprintFromEvidence(
      "error",
      "GuestLeadDatabaseDeadlineError",
      message,
      [{ ...evidence, databaseDeadlinePhase: "lookup" }],
    ),
  ).not.toBe(group);
  expect(
    fingerprintFromEvidence(
      "error",
      "GuestLeadDatabaseDeadlineError",
      message,
      [{ ...evidence, driverFailure: "Connection terminated" }],
    ),
  ).toBeUndefined();
});

it("groups guest lead Postgres statement timeouts (57014) by phase across routes", () => {
  const message = "Anonymous lead creation failed in middleware";
  const base = {
    driverFailure: "canceling statement due to statement timeout",
    databaseCode: "57014",
    stage: "insert",
    creationStage: "provision",
    databaseAttempt: { phase: "insert-guest" },
  };
  const comparePage = fingerprintFromEvidence("error", "error", message, [
    { locale: "en-GLOBAL" },
    { ...base, path: "/en-GLOBAL/models/compare/gpt-oss-120b-free/qwen-4-35b" },
  ]);
  const storyPage = fingerprintFromEvidence("error", "error", message, [
    { locale: "en-GB" },
    { ...base, path: "/en-GB/story" },
  ]);
  const differentPhase = fingerprintFromEvidence("error", "error", message, [
    { locale: "en-GLOBAL" },
    { ...base, databaseAttempt: { phase: "lookup" }, stage: "lookup" },
  ]);
  const jsDeadline = fingerprintFromEvidence("error", "error", message, [
    { locale: "en-GLOBAL" },
    {
      driverFailure: "Guest lead database deadline exceeded",
      databaseDeadlinePhase: "insert-guest",
      stage: "provision",
      path: "/en-GB/story",
    },
  ]);

  expect(comparePage).toBeDefined();
  expect(storyPage).toBe(comparePage);
  expect(differentPhase).not.toBe(comparePage);
  expect(jsDeadline).not.toBe(comparePage);
});

it("groups proxy failures only when the upstream identified lead middleware", () => {
  const message = "[Proxy] Upstream returned an HTTP failure";
  const evidence = {
    upstreamFailureBoundary: "lead-middleware",
    leadFailurePhase: "provision",
    status: 503,
    method: "GET",
    requestKind: "document",
  };
  const group = fingerprintFromEvidence("error", null, message, [
    { ...evidence, path: "/en-US/path-one", targetPort: 3001 },
  ]);
  expect(group).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...evidence,
        path: "/de-DE/path-two",
        targetPort: 3002,
        method: "HEAD",
        requestKind: "flight",
      },
    ]),
  ).toBe(group);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...evidence, leadFailurePhase: "lookup" },
    ]),
  ).not.toBe(group);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...evidence, upstreamFailureBoundary: "correlated-upstream-response" },
    ]),
  ).toBeUndefined();
});

it("groups classified upstream failures across models, requests and stream phases", () => {
  const message = "[AI Stream] Provider emitted error part";
  const sample = {
    apiProvider: "openuncensored",
    errorPartPhase: "before-output",
    upstreamReason: "errors.upstreamConnectionClosed",
    model: "glm",
    providerRequestId: "first",
  };
  const key = fingerprintFromEvidence("error", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, model: "qwen", providerRequestId: "next" },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, errorPartPhase: "after-answer-text" },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, upstreamReason: null },
    ]),
  ).toBeUndefined();
  // Rows logged before the text was classified group by the derived cause
  // (prod 12-11: three grok-4.7 rows, three groups).
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        upstreamReason: null,
        error: "Stream ended before a terminal response event",
      },
    ]),
  ).toBe(key);
});

it("groups renderer-unreachable proxy rows of one restart by message and transport error", () => {
  const unreachable = (path: string, elapsedMs: number): string | undefined =>
    fingerprintFromEvidence("error", null, "[Proxy] Server unreachable", [
      { locale: "en-GLOBAL" },
      {
        path,
        error:
          "ECONNRESET: The socket connection was closed unexpectedly. For more information, pass `verbose: true` in the second argument to fetch()",
        method: "GET",
        elapsedMs,
        errorCode: "UNKNOWN",
        requestId: crypto.randomUUID(),
      },
    ]);
  const first = unreachable("/en-US/story", 4019);
  expect(first).toBeDefined();
  expect(unreachable("/en-US/models/:id", 6825)).toBe(first);
  expect(
    fingerprintFromEvidence("error", null, "[Proxy] Server unreachable", [
      {
        path: "/en-US/story",
        error: "EPIPE: broken pipe",
        errorCode: "UNKNOWN",
      },
    ]),
  ).not.toBe(first);

  const retry = (path: string, uptime: number): string | undefined =>
    fingerprintFromEvidence(
      "warn",
      null,
      "[Proxy] Server not ready, retrying",
      [
        {
          path,
          uptime,
          attempt: 1,
          delayMs: 500,
          elapsedMs: uptime,
          lastErrorCode: "ECONNREFUSED",
          nextEverResponded: true,
        },
      ],
    );
  expect(retry("/en-US/story", 1587)).toBe(
    retry("/en-GLOBAL/models/:id", 1588),
  );
  expect(retry("/en-US/story", 1587)).not.toBe(first);
});

it("groups late guest geo lookups by driver failure and refresh phase", () => {
  const geo = (path: string, phase: string): string | undefined =>
    fingerprintFromEvidence(
      "warn",
      "Error",
      "Guest geo lookup did not finish before lead provisioning",
      [
        {
          path,
          method: "GET",
          budgetMs: 150,
          elapsedMs: 10457,
          driverFailure: "Guest lead database deadline exceeded",
          requestAborted: false,
          geoRefreshPhase: phase,
          remainingLeadBudgetMs: 1346,
        },
      ],
    );
  expect(geo("/en-US/story", "decode")).toBe(
    geo("/en-US/media-studio/speech", "decode"),
  );
  expect(geo("/en-US/story", "decode")).not.toBe(
    geo("/en-US/story", "table-query"),
  );
});

it("groups chat error bubbles by the server's presented cause", () => {
  // Prod 12-10 (dTKLbB): "model overloaded" and other external failures with
  // the same error shape shared one bubble row.
  const message = "[client] Chat: Error message bubble shown to user";
  const shape = {
    component: "ErrorMessageBubble",
    errorType: "STREAM_ERROR",
    streamErrorKey: "errorTypes.external_service_error",
    presentedErrorCode: 500,
  };
  const overloaded = fingerprintFromEvidence("error", null, message, [
    { ...shape, streamErrorCause: "errors.modelOverloaded", threadId: "a" },
  ]);
  expect(overloaded).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...shape, streamErrorCause: "errors.modelOverloaded", threadId: "b" },
    ]),
  ).toBe(overloaded);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...shape, streamErrorCause: "errors.upstreamConnectionClosed" },
    ]),
  ).not.toBe(overloaded);
  // Plain and structured payloads of one cause share a row (prod CGf7G41K,
  // UHmaxfxk); a structured key naming another error keeps its own.
  const plain = { ...shape, streamErrorCause: "errors.providerBusy" };
  const busy = fingerprintFromEvidence("error", null, message, [
    { ...plain, structuredErrorKey: null },
  ]);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...plain, structuredErrorKey: shape.streamErrorKey },
    ]),
  ).toBe(busy);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...plain, structuredErrorKey: "errorTypes.http_error" },
    ]),
  ).not.toBe(busy);
});

it("groups unrecovered payment reversals by kind, recovery evidence and transaction match", () => {
  const message =
    "Payment reversal left credits unrecovered and needs manual review";
  const fp = (
    kind: string,
    recoveryEvidence: string,
    paymentTransactionMatched: boolean,
    sourceRef: string,
    unrecoveredCredits: number,
  ): string | undefined =>
    fingerprintFromEvidence("error", null, message, [
      {
        kind,
        sourceRef,
        userId: `user-${sourceRef}`,
        transactionId: `tx-${sourceRef}`,
        revokedCredits: 2050,
        unrecoveredCredits,
        refusalDetail: {
          ledgerReceiptId: `rcpt-${sourceRef}`,
          recoveredCredits: 2050 - unrecoveredCredits,
          grantedCredits: 2050,
          reversedFraction: 1,
          matchedPackCount:
            recoveryEvidence === "no-matching-live-pack" ? 0 : 1,
          packTakeCount: 1,
          recoveryRule: "original-payment-packs-only",
          recoveryEvidence,
          paymentTransactionMatched,
        },
      },
    ]);
  const a = fp("refund", "insufficient-pack-balance", true, "rf-a", 725.3);
  const b = fp("refund", "insufficient-pack-balance", true, "rf-b", 1672.52);
  expect(a).toBeDefined();
  expect(b).toBe(a);
  expect(fp("refund", "no-matching-live-pack", true, "rf-c", 800)).not.toBe(a);
  expect(
    fp("dispute", "insufficient-pack-balance", true, "dp-d", 400),
  ).not.toBe(a);
  expect(
    fp("refund", "insufficient-pack-balance", false, "rf-e", 800),
  ).not.toBe(a);
});

it("keeps one protective refund group per case across retries", () => {
  const body =
    '{"error":{"type":"bad_request","message":"You don\'t have enough funds available in your account to refund this amount","code":"not_enough_balance"}}';
  const nonOk = (
    providerPaymentId: string,
    outcome: string,
    remoteRequestId: string,
    trace: Record<string, string>,
  ): string | undefined =>
    fingerprintFromEvidence(
      "warn",
      null,
      "Protective refund Whop mutation non-ok",
      [
        { locale: "en-GLOBAL" },
        { providerPaymentId, status: 400, body, outcome, remoteRequestId },
        trace,
      ],
    );
  const first = nonOk("pay_a", "failed", "req-1", {
    node: "node-a",
    requestId: "request-1",
  });
  expect(first).toBeDefined();
  expect(
    nonOk("pay_a", "insufficient_balance", "req-2", { node: "node-b" }),
  ).toBe(first);
  expect(nonOk("pay_b", "failed", "req-3", { node: "node-a" })).not.toBe(first);

  const wait = (
    message: string,
    paymentId: string,
    trace: Record<string, string>,
  ): string | undefined =>
    fingerprintFromEvidence("warn", null, message, [
      { locale: "en-GLOBAL" },
      {
        retry: "payment-protective-refund-resume",
        caseId: "case-1",
        provider: "enums.paymentProvider.whop",
        paymentId,
        inspectionState: "ready",
        providerPaymentId: `provider-${paymentId}`,
      },
      trace,
    ]);
  const still =
    "Protective refund still waiting for provider balance (not_enough_balance)";
  const stillA = wait(still, "payment-a", { node: "node-a", requestId: "r1" });
  expect(stillA).toBeDefined();
  expect(wait(still, "payment-a", { node: "node-b" })).toBe(stillA);
  expect(wait(still, "payment-b", { node: "node-a" })).toBe(stillA);
  expect(
    fingerprintFromEvidence("warn", null, still, [
      { locale: "en-GLOBAL" },
      { caseId: "case-2", paymentId: "payment-a" },
      { node: "node-a" },
    ]),
  ).not.toBe(stillA);
});

it("groups DescribeImage/Video/Audio remote media failures by disposition, reason/status and ownPathKind", () => {
  const message = "[DescribeImage] Remote media could not be loaded";
  const fp = (
    disposition: string,
    host: string,
    elapsedMs: number,
    policyReason?: string,
    status?: number,
    ownPathKind: string | null = null,
  ): string | undefined =>
    fingerprintFromEvidence("warn", null, message, [
      {
        ownPathKind,
        ownPathDepth: null,
        mediaDownload: {
          host,
          elapsedMs,
          disposition,
          ...(policyReason !== undefined ? { policyReason } : {}),
          ...(status !== undefined ? { status } : {}),
          redirectHops: 0,
        },
      },
    ]);
  const a = fp(
    "policy-refusal",
    "storage.example.com",
    7,
    "URL host does not resolve",
  );
  expect(a).toBeDefined();
  expect(
    fp("policy-refusal", "other.example.com", 42, "URL host does not resolve"),
  ).toBe(a);
  expect(
    fp("policy-refusal", "private.invalid", 5, "Private address"),
  ).not.toBe(a);
  expect(fp("http-failure", "cdn.invalid", 120, undefined, 502)).not.toBe(a);
  // A bot challenge groups apart from other 403s (expired signed links).
  const challenge = (host: string): string | undefined =>
    fingerprintFromEvidence("warn", null, message, [
      {
        ownPathKind: null,
        mediaDownload: {
          host,
          disposition: "http-failure",
          status: 403,
          botChallenge: true,
        },
      },
    ]);
  expect(challenge("www.one.invalid")).toBe(challenge("www.two.invalid"));
  expect(challenge("www.one.invalid")).not.toBe(
    fp("http-failure", "cdn.invalid", 39, undefined, 403),
  );
});

it("groups OpenRouter video refusal cost verification failures across job ids", () => {
  const message = "[OpenRouter Video] Refusal cost could not be verified";
  const fp = (
    providerModel: string,
    providerJobId: string,
    reason: string,
    lastFailure: string | null,
  ): string | undefined =>
    fingerprintFromEvidence("error", null, message, [
      { providerModel, providerJobId, reason, lastFailure, attempts: 5 },
    ]);
  const a = fp(
    "x-ai/grok-imagine-video",
    "gen-vid-100-aaa",
    "stats-not-ready",
    "HTTP 404",
  );
  expect(a).toBeDefined();
  expect(
    fp(
      "x-ai/grok-imagine-video",
      "gen-vid-200-bbb",
      "stats-not-ready",
      "HTTP 404",
    ),
  ).toBe(a);
  expect(
    fp(
      "x-ai/grok-imagine-video",
      "gen-vid-300-ccc",
      "lookup-failed",
      "HTTP 502",
    ),
  ).not.toBe(a);
});

it("groups VideoGen missing start image warnings by model, provider and reason", () => {
  const message = "[VideoGen] Model requires a start image";
  const fp = (
    model: string,
    provider: string,
    frameRoles: string[] | undefined,
  ): string | undefined =>
    fingerprintFromEvidence("warn", null, message, [
      {
        model,
        provider,
        refusalDetail: {
          reason: "missing-start-image",
          stage: "before-provider-request",
          ...(frameRoles ? { frameRoles } : {}),
        },
      },
    ]);
  const a = fp("wan-2-6-i2v-flash", "modelslab", undefined);
  expect(a).toBeDefined();
  expect(fp("wan-2-6-i2v-flash", "modelslab", ["reference"])).toBe(a);
  expect(fp("other-i2v-model", "modelslab", undefined)).not.toBe(a);
});

it("groups UncensoredAI interrupted flat-estimate warnings across trace receipts", () => {
  const message =
    "[AI Stream] UncensoredAI interrupted stream did not report cost - billing flat estimate";
  const fp = (
    proxyRequestId: string,
    edgeRayId: string,
    emptyStep: boolean,
  ): string | undefined =>
    fingerprintFromEvidence("warn", null, message, [
      {
        apiProvider: "uncensored-ai",
        providerModel: "uncensored-lm",
        upstreamCostEvidence: "stream-error-output-estimated",
        emptyStep,
        proxyRequestId,
        edgeRayId,
      },
    ]);
  const a = fp("req-1", "ray-1-AMS", false);
  expect(a).toBeDefined();
  expect(fp("req-2", "ray-2-DUS", false)).toBe(a);
  expect(fp("req-3", "ray-3-DUS", true)).not.toBe(a);
});

it("groups context overflow prompt size breakdowns by route and output phase", () => {
  const message = "[AI Stream] Context overflow: prompt size breakdown";
  const fp = (
    apiProvider: string,
    providerModel: string,
    totalChars: number,
    forwardedOutput: boolean,
  ): string | undefined =>
    fingerprintFromEvidence("error", null, message, [
      {
        apiProvider,
        providerModel,
        totalChars,
        streamFailureEvidence: { forwardedOutput },
      },
    ]);
  const a = fp("uncensored-ai", "uncensored-lm", 71181, false);
  expect(a).toBeDefined();
  expect(fp("uncensored-ai", "uncensored-lm", 95000, false)).toBe(a);
  expect(fp("uncensored-ai", "uncensored-lm", 71181, true)).not.toBe(a);
  expect(fp("nano-gpt", "z-ai/glm-5.3-uncensored", 71181, false)).not.toBe(a);
});

it("groups empty replacements by the serving provider, independent of receipt IDs", () => {
  const fp = (apiProvider: string, responseId: string): string | undefined =>
    fingerprintFromEvidence(
      "error",
      null,
      "[Route failover] Replacement provider returned no answer",
      [
        {
          apiProvider,
          providerModel: "fixture-model",
          kind: "upstream-empty-response",
          recovered: false,
          ending: "next-route-empty",
          providerStepEvidence: { replacementStream: { responseId } },
        },
      ],
    );
  const venice = fp("venice-ai", "fixture-receipt-1");
  expect(venice).toBeDefined();
  expect(fp("venice-ai", "fixture-receipt-2")).toBe(venice);
  expect(fp("aimlapi", "fixture-receipt-1")).not.toBe(venice);
});

it("groups one uncensored route's filter errors across replacement outcomes", () => {
  const message = "[Route failover] Provider filtered an uncensored route";
  const first = {
    apiProvider: "nano-gpt",
    providerModel: "dealignai/deepseek-v4.1-flash-1214-uncensored",
    kind: "content-policy",
    source: "chat",
    recovered: true,
    ending: "recovered",
  };
  const fingerprint = fingerprintFromEvidence("error", null, message, [first]);
  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...first,
        recovered: false,
        ending: "next-route-failed",
      },
    ]),
  ).toBe(fingerprint);
  for (const other of [
    { apiProvider: "other-provider" },
    { providerModel: "other-model" },
    { kind: "other-refusal" },
  ]) {
    expect(
      fingerprintFromEvidence("error", null, message, [{ ...first, ...other }]),
    ).not.toBe(fingerprint);
  }
});

it("groups route failover provider errors by provider, route, kind, and recovery", () => {
  const message = "[Route failover] Provider overloaded on route";
  const fp = (
    providerModel: string,
    recovered: boolean,
    ending: string,
    threadId: string,
  ): string | undefined =>
    fingerprintFromEvidence("error", null, message, [
      {
        apiProvider: "nano-gpt",
        providerModel,
        kind: "upstream-overloaded",
        recovered,
        ending,
        providerStepEvidence: { threadId },
      },
    ]);
  const a = fp("xiaomi/mimo-v2.6-flash-abliterated", true, "recovered", "t-1");
  expect(a).toBeDefined();
  expect(
    fp("xiaomi/mimo-v2.6-flash-abliterated", true, "recovered", "t-2"),
  ).toBe(a);
  expect(
    fp("xiaomi/mimo-v2.6-flash-abliterated", false, "no-other-route", "t-3"),
  ).not.toBe(a);
  expect(fp("z-ai/glm-5.3-uncensored", true, "recovered", "t-4")).not.toBe(a);
  const emptyFp = fingerprintFromEvidence(
    "error",
    null,
    "[Route failover] Provider returned repeated empty responses",
    [
      {
        apiProvider: "nano-gpt",
        providerModel: "openai/gpt-6.1-terra",
        kind: "upstream-empty-response",
        recovered: true,
        ending: "recovered",
        providerStepEvidence: { threadId: "t-5" },
      },
    ],
  );
  expect(emptyFp).toBeDefined();
  expect(
    fingerprintFromEvidence(
      "error",
      null,
      "[Route failover] Provider returned repeated empty responses",
      [
        {
          apiProvider: "nano-gpt",
          providerModel: "openai/gpt-6.1-terra",
          kind: "upstream-empty-response",
          recovered: true,
          ending: "recovered",
          providerStepEvidence: { threadId: "t-6" },
        },
      ],
    ),
  ).toBe(emptyFp);
});

it("keeps the existing empty route group when the message names the lack of a replacement", () => {
  const failure = {
    apiProvider: "nano-gpt",
    providerModel: "openai/gpt-6.1-terra",
    kind: "upstream-empty-response",
    recovered: false,
    ending: "no-other-route",
  };
  const previous = fingerprintFromEvidence(
    "error",
    null,
    "[Route failover] Provider returned repeated empty responses",
    [failure],
  );
  expect(previous).toBeDefined();
  for (const requestId of ["req-fixture-1", "req-fixture-2"]) {
    expect(
      fingerprintFromEvidence(
        "error",
        null,
        "[Route failover] Provider returned an empty response with no eligible replacement",
        [
          {
            ...failure,
            providerStepEvidence: { refusedStream: { requestId } },
          },
        ],
      ),
    ).toBe(previous);
  }
});

it("groups OpenRouter video submit failures by the supplier outcome", () => {
  const message = "[OpenRouter Video] Submit failed";
  const failure = {
    status: 400,
    providerModel: "bytedance/seedance-2.0",
    failureKind: "other",
    responseKind: "json",
    providerJobId: "fixture-edge-a",
    submittedSettings: { duration: 5, resolution: null },
    providerStepEvidence: { providerErrorCode: 400, responseBytes: 247 },
  };
  const key = fingerprintFromEvidence("error", null, message, [failure]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...failure,
        providerJobId: "fixture-edge-b",
        submittedSettings: { duration: 15, resolution: "720p" },
        providerStepEvidence: { providerErrorCode: 400, responseBytes: 313 },
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...failure, responseKind: "non-json", providerStepEvidence: undefined },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...failure, failureKind: "content-policy" },
    ]),
  ).not.toBe(key);
});

it("groups AI/ML API account restrictions per operation across requests and models", () => {
  const imageRestriction =
    "[AIMLAPI Images] Provider restricted image requests for the account";
  const videoRestriction =
    "[AIMLAPI Video] Provider restricted video requests for the account";
  const first = {
    status: 403,
    model: "google/gemini-nano-banana-3",
    refusalKind: "accountPolicy",
    providerRequestId: "image-request-one",
    hasReference: true,
  };
  const second = {
    status: 403,
    model: "fixture-other-model",
    refusalKind: "accountPolicy",
    providerRequestId: "image-request-two",
    hasReference: false,
  };
  const image = fingerprintFromEvidence("error", null, imageRestriction, [
    first,
  ]);
  const video = fingerprintFromEvidence("error", null, videoRestriction, [
    first,
  ]);

  expect(image).toBeDefined();
  expect(video).toBeDefined();
  expect(image).not.toBe(video);
  expect(
    fingerprintFromEvidence("error", null, imageRestriction, [second]),
  ).toBe(image);
  expect(
    fingerprintFromEvidence("error", null, videoRestriction, [second]),
  ).toBe(video);
  expect(
    fingerprintFromEvidence("error", null, "[AIMLAPI Images] API error", [
      { ...first, failureClass: "forbidden" },
    ]),
  ).not.toBe(image);
});

it("groups an AI/ML API account refusal by the held chat model", () => {
  const message = "[AI/ML API] Provider refused a model for our account";
  const first = {
    status: 403,
    model: "openai/gpt-6.1-terra",
    heldProviderModel: "openai/gpt-6.1-terra",
    heldUntil: "2026-12-29T14:00:00Z",
    accessDenialDigest: "first-receipt",
  };
  const fingerprint = fingerprintFromEvidence("error", null, message, [first]);
  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...first, heldUntil: "2026-12-29T15:00:00Z", accessDenialDigest: "next" },
    ]),
  ).toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...first, heldProviderModel: "another/model" },
    ]),
  ).not.toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", null, message, [{ status: 403 }]),
  ).toBeUndefined();
});

it("groups AI/ML API image failures by model, status and class, not per request", () => {
  const message = "[AIMLAPI Images] API error";
  const legacy = {
    status: 529,
    model: "aimlapi/seedream-5.5-uncensored",
    error:
      "The service is temporarily overloaded. Please retry shortly. (HTTP 529)",
    size: "1088x1920",
    hasReference: true,
    promptLength: 640,
    attempts: 2,
    providerJobId: "job-a",
    previousProviderJobId: "job-b",
  };
  const sample = { ...legacy, failureClass: "overloaded" };
  const key = fingerprintFromEvidence("error", null, message, [
    { locale: "en-GLOBAL" },
    sample,
  ]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { locale: "de-DE" },
      {
        ...sample,
        size: "1440x1440",
        hasReference: false,
        promptLength: 876,
        providerJobId: "job-c",
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, status: 500, failureClass: "no-image-output" },
    ]),
  ).not.toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, model: "google/gemini-nano-banana-3" },
    ]),
  ).not.toBe(key);
  // Rows written before the class existed keep the general fingerprint.
  expect(
    fingerprintFromEvidence("error", null, message, [legacy]),
  ).toBeUndefined();
});

it("groups an all-black supplier image by provider route and operation, not by size", () => {
  const message =
    "[ImageGen] Provider returned an all-black image - not billed";
  const sample = {
    model: "qwen-edit",
    provider: "venice-ai",
    operation: "edit",
    configuredSize: "post.size.square1024",
    requestedAspectRatio: null,
    width: 1024,
    height: 1024,
    providerStepEvidence: {
      model: "qwen-edit-uncensored",
      providerJobId: "job-a",
    },
  };
  const key = fingerprintFromEvidence("error", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        configuredSize: "post.size.portrait1792",
        requestedAspectRatio: "9:16",
        providerStepEvidence: {
          model: "qwen-edit-uncensored",
          providerJobId: "job-b",
        },
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, operation: "create" },
    ]),
  ).not.toBe(key);
});

it("groups same-model image route failovers by route pair and outcome, not by provider text", () => {
  const message =
    "[ImageGen] Provider route failed - same model retried on the next route";
  const sample = {
    model: "gemini-3-pro-image-preview",
    failedProvider: "modelslab",
    failedProviderModel: "nano-banana-pro",
    failoverProvider: "aimlapi",
    failoverProviderModel: "google/gemini-3-pro-image-preview",
    recovered: true,
    failoverOutcome: "served",
    failureKind: "outage",
    providerError: "This model is temporarily unavailable. job 197512910",
  };
  const key = fingerprintFromEvidence("error", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        providerError: "Request failed, try new API call 197513095",
      },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, recovered: false, failoverOutcome: "failed" },
    ]),
  ).not.toBe(key);
});

it("groups a plan quota route state by provider and state, not by its credit numbers", () => {
  const message = "[Quota routes] Plan quota route state changed";
  const sample = {
    provider: "gab-ai",
    state: "exhausted",
    previousState: null,
    planCredits: 2000,
    usedCredits: 1876.40657,
    remainingCredits: 123.5934299999999,
    paceLimitCredits: 675,
    reserveCredits: 500,
  };
  const key = fingerprintFromEvidence("warn", null, message, [sample]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      {
        ...sample,
        usedCredits: 1883.89311,
        remainingCredits: 116.1,
        paceLimitCredits: 681,
      },
      { node: "node-b", requestId: "request-b" },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...sample, state: "stale" },
    ]),
  ).not.toBe(key);
});

it("groups run_code stops by stop kind, not by per-run measurements", () => {
  const message = "[RunCode] Run stopped";
  const sample = {
    kind: "wall-limit",
    cpuSeconds: 0.2400000000000002,
    peakMemoryMb: 212,
    wallMs: 300001,
    inputFiles: 0,
    inputBytes: 0,
  };
  const key = fingerprintFromEvidence("warn", null, message, [
    { locale: "en-GLOBAL" },
    sample,
    { node: "node-a", requestId: "request-a" },
  ]);
  expect(key).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { locale: "de-DE" },
      {
        ...sample,
        cpuSeconds: 0.11,
        peakMemoryMb: 231,
        wallMs: 300052,
        inputFiles: 2,
        inputBytes: 4096,
      },
      { node: "node-b", requestId: "request-b" },
    ]),
  ).toBe(key);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...sample, kind: "memory-limit" },
    ]),
  ).not.toBe(key);
  expect(fingerprintFromEvidence("error", null, message, [sample])).not.toBe(
    key,
  );
});

it("keeps sandbox crashes separate from wall limits across direct and wrapped Python calls", () => {
  const message = "[AI Tool] Tool call failed";
  const stop = {
    toolName: "run_code",
    errorKey: "errorTypes.bad_request",
    denialCode: "run-code-wall-limit",
    denialEvidence: { kind: "wall-limit", wallMs: 300003, cpuSeconds: 0.18 },
  };
  const wall = fingerprintFromEvidence("error", null, message, [stop]);
  expect(wall).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...stop,
        toolName: "execute-tool",
        targetToolName: "run-code",
      },
    ]),
  ).toBe(wall);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...stop,
        toolName: "python",
        denialCode: "run-code-crashed",
        denialEvidence: { kind: "crashed", wallMs: 200, cpuSeconds: 0.18 },
      },
    ]),
  ).not.toBe(wall);
});

it("groups one provider mail block across alerts with changing counts", () => {
  const message = "Email delivery blocked by outlook.com";
  const alert = (
    affectedRecipients: number,
    firstBounceAgeMs: number,
  ): string | undefined =>
    fingerprintFromEvidence("error", null, message, [
      { locale: "en-GLOBAL" },
      {
        reason: "5.7.1 S3150",
        smtpPolicyBlock: "S3150",
        affectedRecipients,
        firstBounceAgeMs,
        reportAgeMs: firstBounceAgeMs / 10,
      },
    ]);
  expect(alert(9, 151_368_361)).toBeDefined();
  expect(alert(9, 151_368_361)).toBe(alert(12, 192_521_831));
  expect(
    fingerprintFromEvidence("error", null, message, [
      { reason: "5.7.1 S3140" },
    ]),
  ).not.toBe(alert(12, 192_521_831));
});

it("groups compacting progress and output-budget warnings by model, provider and route", () => {
  const running = "[Compacting] Summarizer still running";
  const runningSample = (
    overrides: Partial<{
      locale: string;
      model: string;
      apiProvider: string;
      providerModel: string;
      summaryKind: string;
      isIncognito: boolean;
      threadId: string;
      elapsedMs: number;
      summaryChars: number;
      firstReasoningMs: number | null;
    }>,
  ): string | undefined =>
    fingerprintFromEvidence("warn", null, running, [
      { locale: overrides.locale ?? "en-GLOBAL" },
      {
        model: "deepseek-v4.1-flash-1214-uncensored",
        apiProvider: "nano-gpt",
        providerModel: "openuncensored/deepseek-v4.1-flash-1214-uncensored",
        summaryKind: "turn",
        isIncognito: false,
        threadId: "thread-a",
        elapsedMs: 180_001,
        summaryChars: 32_858,
        firstReasoningMs: null,
        ...overrides,
      },
    ]);
  const baseRunning = runningSample({});
  expect(baseRunning).toBeDefined();
  expect(
    runningSample({
      locale: "fr-FR",
      isIncognito: true,
      threadId: "thread-b",
      elapsedMs: 360_002,
      summaryChars: 55_301,
      firstReasoningMs: 4721,
    }),
  ).toBe(baseRunning);
  expect(runningSample({ summaryKind: "background" })).not.toBe(baseRunning);
  expect(
    runningSample({
      providerModel: "dealignai/deepseek-v4.1-flash-1214-uncensored",
    }),
  ).not.toBe(baseRunning);

  const budget = "[Compacting] Summary reached its output budget";
  const budgetSample = (
    overrides: Partial<{
      locale: string;
      model: string;
      apiProvider: string;
      providerModel: string;
      threadId: string;
      summaryChars: number;
      elapsedMs: number;
    }>,
  ): string | undefined =>
    fingerprintFromEvidence("warn", null, budget, [
      { locale: overrides.locale ?? "en-GLOBAL" },
      {
        model: "deepseek-v4.1-flash-1214-uncensored",
        apiProvider: "nano-gpt",
        providerModel: "openuncensored/deepseek-v4.1-flash-1214-uncensored",
        threadId: "thread-a",
        outputLimit: 16_384,
        outputTokens: 16_384,
        summaryChars: 35_825,
        elapsedMs: 198_172,
        ...overrides,
      },
    ]);
  const baseBudget = budgetSample({});
  expect(baseBudget).toBeDefined();
  expect(
    budgetSample({
      locale: "en-US",
      threadId: "thread-c",
      summaryChars: 51_776,
      elapsedMs: 239_252,
    }),
  ).toBe(baseBudget);
  expect(
    budgetSample({
      model: "qwen4-35b-a3b-uncensored-tee",
      providerModel: "TEE/qwen4-35b-a3b-uncensored",
    }),
  ).not.toBe(baseBudget);
});

it("groups Slow turn phase tool aliases under one canonical tool cause (prod yNvMBgKb/ppUNMVzo)", () => {
  const message = "[AI Stream] Slow turn phase";
  const shortAlias = fingerprintFromEvidence("warn", null, message, [
    { locale: "en-GLOBAL" },
    {
      model: "glm-5.3-uncensored",
      provider: "openuncensored",
      slowPhase: "tool-execution",
      slowCause: "fetch-url",
    },
  ]);
  const longAlias = fingerprintFromEvidence("warn", null, message, [
    { locale: "en-GLOBAL" },
    {
      model: "deepseek-v4.1-flash-1214-uncensored",
      provider: "nano-gpt",
      slowPhase: "tool-execution",
      slowCause: "fetch-url-content",
    },
  ]);
  expect(shortAlias).toBeDefined();
  expect(longAlias).toBe(shortAlias);

  const pythonSnake = fingerprintFromEvidence("warn", null, message, [
    { locale: "en-GB" },
    { slowPhase: "tool-execution", slowCause: "run_code" },
  ]);
  const pythonKebab = fingerprintFromEvidence("warn", null, message, [
    { locale: "en-GB" },
    { slowPhase: "tool-execution", slowCause: "run-code" },
  ]);
  expect(pythonSnake).toBeDefined();
  expect(pythonKebab).toBe(pythonSnake);
  expect(pythonSnake).not.toBe(shortAlias);
});

it("groups mid-stream compacting failures by model and route", () => {
  const midStream =
    "[MidStreamCompacting] Summary failed - continuing with the original context";
  const midA = fingerprintFromEvidence("warn", null, midStream, [
    { locale: "en-GLOBAL" },
    {
      model: "qwen4-35b-a3b-dealignai",
      apiProvider: "nano-gpt",
      providerModel: "dealignai/qwen4-35b-a3b-abliterated",
      errorName: "AI_StreamProviderError",
      upstreamStatus: null,
      summaryChars: 0,
      summaryRetries: 0,
    },
  ]);
  const midB = fingerprintFromEvidence("warn", null, midStream, [
    { locale: "en-US" },
    {
      model: "qwen4-35b-a3b-dealignai",
      apiProvider: "nano-gpt",
      providerModel: "dealignai/qwen4-35b-a3b-abliterated",
      errorName: "AI_StreamProviderError",
      upstreamStatus: null,
      summaryChars: 120,
      summaryRetries: 2,
    },
  ]);
  expect(midA).toBeDefined();
  expect(midB).toBe(midA);
  expect(
    fingerprintFromEvidence("warn", null, midStream, [
      { locale: "en-GLOBAL" },
      {
        model: "qwen4-35b-a3b-dealignai",
        apiProvider: "nano-gpt",
        providerModel: "dealignai/qwen4-35b-a3b-abliterated",
        errorName: "AI_StreamProviderError",
        upstreamStatus: 502,
      },
    ]),
  ).not.toBe(midA);
});

it("groups localStorage/sessionStorage/cookie failures by platform, area, errorName, quota and security without splitting per key", () => {
  const msg = "[client] [storage] localStorage.get failed";
  const a = fingerprintFromEvidence("warn", null, msg, [
    { locale: "es-ES" },
    {
      key: "theme_v2",
      platform: "web",
      storageArea: "localStorage",
      errorName: "UnknownError",
      errorMessage:
        '[Exception... "Failure" nsresult: "0x80004005 (NS_ERROR_FAILURE)" location: "JS frame :: https://unbottled.ai/_next/static/chunks/703045-aaa.js :: I :: line 1"]',
      quotaExceeded: false,
      securityBlocked: false,
    },
  ]);
  const b = fingerprintFromEvidence("warn", null, msg, [
    { locale: "es-ES" },
    {
      key: "incognito_threads",
      platform: "web",
      storageArea: "localStorage",
      errorName: "UnknownError",
      errorMessage:
        '[Exception... "Failure" nsresult: "0x80004005 (NS_ERROR_FAILURE)" location: "JS frame :: https://unbottled.ai/_next/static/chunks/703045-bbb.js :: I :: line 1"]',
      quotaExceeded: false,
      securityBlocked: false,
    },
  ]);
  const quota = fingerprintFromEvidence("warn", null, msg, [
    { locale: "es-ES" },
    {
      key: "theme_v2",
      platform: "web",
      storageArea: "localStorage",
      errorName: "QuotaExceededError",
      quotaExceeded: true,
      securityBlocked: false,
    },
  ]);
  expect(a).toBeDefined();
  expect(b).toBe(a);
  expect(quota).not.toBe(a);
});

it("groups dom-guard first-occurrence and summary reports together for the same repair class (prod RjaFmP1lp2iRyfQV + 0pLeLhGOgQKHDuyP)", () => {
  const msg =
    "[client] [dom-guard] Foreign DOM mutation has an unverified repair";
  const first = fingerprintFromEvidence("warn", null, msg, [
    { locale: "en-GLOBAL" },
    {
      summary: false,
      operation: "removeChild",
      resolution: "alreadyDetached",
      translatedClass: false,
      extensionMarkers: "",
    },
  ]);
  const summary = fingerprintFromEvidence("warn", null, msg, [
    { locale: "en-GLOBAL" },
    {
      summary: true,
      operation: "removeChild",
      resolution: "alreadyDetached",
      translatedClass: false,
      extensionMarkers: "",
    },
  ]);
  const translated = fingerprintFromEvidence("warn", null, msg, [
    { locale: "en-GLOBAL" },
    {
      summary: true,
      operation: "removeChild",
      resolution: "alreadyDetached",
      translatedClass: true,
      extensionMarkers: "googleTranslateFrame",
    },
  ]);
  expect(first).toBeDefined();
  expect(summary).toBe(first);
  expect(translated).not.toBe(first);
});

it("groups proven visitor-network outages independently of the original socket close", () => {
  const message =
    "[client] [WS Client] Outage on the visitor's network while our edge served others";
  const evidence = {
    visitorNetworkCheck: { verdict: "visitor-network", successfulEdgeProbes: 3 },
  };
  const fingerprint = fingerprintFromEvidence("warn", null, message, [
    { ...evidence, code: 4004, dropCause: "heartbeat-silent" },
  ]);

  expect(fingerprint).toBeDefined();
  expect(fingerprintFromEvidence("warn", null, message, [evidence])).toBe(
    fingerprint,
  );
  expect(
    fingerprintFromEvidence("warn", "TypeError", message, [
      { ...evidence, code: 1006, dropCause: "silent-drop" },
    ]),
  ).toBe(fingerprint);
  expect(fingerprintFromEvidence("warn", null, message, [{}])).toBeUndefined();
});

it("groups unresolved answer links while distinguishing a copied filename in the wrong namespace", () => {
  const message = "[AI Stream] Answer links to a file that does not exist";
  const sample = {
    linkFailure: "file-not-found",
    filenameShownInAnotherNamespace: false,
    model: "first-model",
    storedLinksShown: 3,
  };
  const fingerprint = fingerprintFromEvidence("error", null, message, [sample]);

  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, model: "second-model", storedLinksShown: 0 },
    ]),
  ).toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, filenameShownInAnotherNamespace: true },
    ]),
  ).not.toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, linkFailure: "invalid-namespace" },
    ]),
  ).not.toBe(fingerprint);
});

it("groups Venice poll failures by classified outcome while retaining distinct provider failures", () => {
  const message = "[Venice Video] Retrieve failed";
  const sample = {
    status: 422,
    providerFailureKind: "content-policy",
    providerModel: "first-model",
    providerJobId: "first-job",
    providerCreditsRefunded: 10,
  };
  const fingerprint = fingerprintFromEvidence("error", null, message, [sample]);

  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, providerJobId: "second-job", providerCreditsRefunded: 15 },
    ]),
  ).toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, providerFailureKind: "render-failed" },
    ]),
  ).not.toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", null, message, [{ status: 422 }]),
  ).toBeUndefined();
});

it("keeps a scan of invented addresses in a few groups and our own failures apart", () => {
  const proxy = (route: string, status: number, path: string): string | undefined =>
    fingerprintFromEvidence(
      "error",
      null,
      "[Proxy] Upstream returned an HTTP failure",
      [
        {
          route,
          status,
          path,
          contentType: "text/plain; charset=utf-8",
          failureKind: "server-status",
          upstreamFailureBoundary: "uncorrelated-upstream-response",
        },
      ],
    );
  const invented = proxy("no route", 500, "/x/'/%22");
  expect(invented).toBeDefined();
  expect(proxy("no route", 500, "/_next/$1b/'/%22")).toBe(invented);
  expect(proxy("/models/[modelId]", 500, "/en-US/models/x%")).not.toBe(
    invented,
  );
  expect(proxy("no route", 502, "/x")).not.toBe(invented);

  const script = "[client] Resource failed to load: <script>";
  const file = (resource: string, neverServed?: boolean): string | undefined =>
    fingerprintFromEvidence("error", null, script, [
      { resource, ...(neverServed ? { neverServed } : {}) },
    ]);
  expect(file("/_next/$26", true)).toBeDefined();
  expect(file("/_next/$47", true)).toBe(file("/_next/$26", true));
  expect(file("/_next/static/chunks/main.js")).toBeUndefined();

  const limited = (samples: string): string | undefined =>
    fingerprintFromEvidence(
      "warn",
      null,
      "[client] Client error reports rate-limited",
      [{ samples }],
    );
  expect(limited("a")).toBeDefined();
  expect(limited("a")).toBe(limited("b"));
});
