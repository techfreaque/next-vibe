import { z } from "zod";

const ms = z.number().nonnegative();
const optionalMs = ms.optional();
/**
 * Fields added after rows were stored: a bad value drops only that field, not
 * the whole timing (message-schema reads turnTiming tolerantly as one field).
 */
const tolerantMs = optionalMs.catch(undefined);
const tolerantId = z.string().min(1).max(160).optional().catch(undefined);
/**
 * The pre-call context check's prompt estimate (system prompt + tools +
 * messages): `tokens` as checked (tokenizer-family calibrated),
 * `uncalibratedTokens` before the family factor. Compared with the
 * provider's prompt count to maintain core/token-calibration.ts.
 */
const promptEstimate = z
  .object({
    tokens: z.number().int().nonnegative(),
    uncalibratedTokens: z.number().int().nonnegative(),
  })
  .optional()
  .catch(undefined);
const preparationBreakdown = z
  .object({
    compaction: optionalMs,
    compactionChoiceWait: tolerantMs,
    wakeUpInjection: optionalMs,
    queuedMessage: optionalMs,
    cortexRefresh: optionalMs,
    /** Part of cortexRefresh spent waiting for the message embedding. */
    cortexEmbedWait: optionalMs,
    messageJsonEncoding: tolerantMs,
    messageJsonValidation: tolerantMs,
  })
  .optional();

/** Pre-stream phase durations of a turn (ms). */
export const turnPhasesSchema = z.object({
  httpIntake: optionalMs,
  access: optionalMs,
  skillAndPreferences: optionalMs,
  modelAndCredits: optionalMs,
  threadAndUserMessage: optionalMs,
  systemPrompt: optionalMs,
  history: optionalMs,
  toolCatalog: optionalMs,
  compactionDecision: optionalMs,
  compactionChoiceWait: tolerantMs,
  compaction: optionalMs,
  initialCreditHold: optionalMs,
  attachmentBridge: optionalMs,
  messageJsonEncoding: optionalMs,
  messageJsonValidation: optionalMs,
});

/**
 * What a step asked the model for: settings and sizes, never content. Stored
 * for healthy steps too, so a repeating or garbled answer can be compared
 * with normal traffic (rates per setting, not only the bad rows).
 */
export const stepRequestSchema = z.object({
  temperature: z.number().nullable(),
  topP: z.number().nullable(),
  topK: z.number().nullable(),
  presencePenalty: z.number().nullable(),
  frequencyPenalty: z.number().nullable(),
  maxOutputTokens: z.number().nullable(),
  reasoning: z.string().nullable(),
  reasoningEffort: z.string().nullable(),
  stopSequenceCount: z.number().int().nonnegative(),
  messageCount: z.number().int().nonnegative(),
  lastMessageRole: z.enum(["system", "user", "assistant", "tool"]).nullable(),
  toolCount: z.number().int().nonnegative(),
  /** Characters of earlier reasoning sent back to the model. */
  replayedReasoningChars: z.number().int().nonnegative(),
});
export type StepRequestSettings = z.infer<typeof stepRequestSchema>;

export const turnTimingSchema = z.object({
  version: z.literal(1),
  totalMs: ms,
  firstTextEmittedAtMs: optionalMs,
  firstDeltaPublishedAtMs: optionalMs,
  firstDeltaPublishQueueMs: optionalMs,
  firstMeaningfulPartAtMs: optionalMs,
  promptEstimate,
  unsentStepPreparation: z
    .object({
      index: z.number().int().nonnegative(),
      prepareMs: optionalMs,
      creditHoldMs: optionalMs,
      preparationBreakdown,
    })
    .optional(),
  /**
   * When the client closed the request while the turn kept running, and what
   * the turn was doing then (prod 2026-12-18 01bd9e89: the client gave up at
   * 20.5 s while the system prompt still waited on the message embedding).
   */
  clientClosed: z
    .object({
      atMs: ms,
      activePhases: z.array(z.string()),
      stepIndex: z.number().int().nonnegative().optional(),
    })
    .optional(),
  phases: turnPhasesSchema,
  steps: z.array(
    z.object({
      index: z.number().int().nonnegative(),
      startedAtMs: ms,
      request: stepRequestSchema.optional().catch(undefined),
      betweenStepsMs: optionalMs,
      betweenStepsFallbackToolsMs: optionalMs,
      betweenStepsUnattributedMs: optionalMs,
      meaningfulPartAtMs: optionalMs,
      textEmittedAtMs: optionalMs,
      sdkEndedAtMs: optionalMs,
      sdkStepMs: optionalMs,
      sdkProviderMs: optionalMs,
      providerCompletion: z
        .object({
          finishReason: z.enum([
            "stop",
            "length",
            "content-filter",
            "tool-calls",
            "error",
            "interrupted",
            "other",
          ]),
          inputTokens: z.number().int().nonnegative().optional(),
          // What the supplier read from its prompt cache: a slow first byte
          // with little of it means our prompt prefix changed.
          cachedInputTokens: z.number().int().nonnegative().optional(),
          outputTokens: z.number().int().nonnegative().optional(),
          reasoningTokens: z.number().int().nonnegative().optional(),
          hasText: z.boolean(),
          firstOutputMs: optionalMs,
          longestOutputGapMs: optionalMs,
        })
        .optional(),
      toolCount: z.number().int().nonnegative().optional(),
      longestToolMs: optionalMs,
      longestToolName: z.string().optional(),
      longestToolTarget: z.string().optional(),
      // The slowest tool was dispatched to a connected peer instance, so its
      // time is the peer's (a 90 s inline wait that ran out), not ours.
      longestToolRemote: z.boolean().optional(),
      /**
       * How the peer dispatch ended: its answer, no answer inside the inline
       * wait (parked for a late result), the peer's socket gone by then, a
       * lost result channel or a stop.
       */
      longestToolRemoteDispatch: z
        .object({
          instanceId: z.string(),
          outcome: z.enum([
            "result",
            "failed",
            "wait-upgraded",
            "peer-lost",
            "result-channel-lost",
            "cancelled",
          ]),
          requestTransport: z.string(),
          resultTransport: z.string().nullable(),
          inlineTimeoutMs: ms,
          waitMs: ms,
        })
        .optional(),
      longestToolOutcome: z
        .enum(["sdk-error", "endpoint-error", "result"])
        .optional(),
      longestToolErrorKey: z.string().optional(),
      /** run_code: how long the model's program itself ran in the sandbox. */
      longestToolCodeWallMs: optionalMs,
      /**
       * run_code: "finished", the sandbox limit that stopped it, or "running"
       * for a call that left the turn before its program ended.
       */
      longestToolCodeOutcome: z
        .enum([
          "running",
          "finished",
          "cpu-limit",
          "memory-limit",
          "wall-limit",
          "output-limit",
        ])
        .optional(),
      longestToolCodeOverhead: z
        .object({
          mountMs: ms,
          mountTiming: z
            .object({
              workspaceIndexMs: ms,
              workspaceTextMs: ms,
              nativePathsMs: ms,
              virtualPathsMs: ms,
              storageUrlsMs: ms,
            })
            .optional(),
          sandboxElapsedMs: ms,
          assetsMs: optionalMs,
          slotWaitMs: optionalMs,
          bootMs: optionalMs,
          persistenceMs: optionalMs,
          overtimeMs: optionalMs,
          initialQueuePosition: z.number().int().positive().nullable(),
        })
        .optional(),
      longestToolFetchUrl: z
        .object({
          successfulAttemptMs: optionalMs,
          returnedContentChars: z.number().int().nonnegative().optional(),
          /** Where the fetch time went: supplier vs our own processing. */
          lanes: z
            .object({
              winningLane: z
                .enum(["browser", "request", "direct", "scrapingbee"])
                .optional(),
              laneMemory: z.enum([
                "none",
                "request-url",
                "quiet-browser-host",
                "browser-host",
                "browser-only-url",
                "raw-github",
              ]),
              fetchMs: ms,
              ownMs: ms,
              waitBeforeWinningLaneMs: ms,
              supplierMs: optionalMs,
              scrappeyDeadlineRecorded: z.boolean().optional(),
              supplierTransitMs: optionalMs,
              supplierAntibotProvider: z.string().optional(),
              siteRefusalStatus: z.number().int().optional(),
              directLaneMs: optionalMs,
              directLane: z
                .object({
                  outcome: z.string(),
                  phase: z
                    .enum([
                      "robots-request",
                      "robots-body",
                      "target-request",
                      "target-body",
                    ])
                    .optional(),
                  deadlineMs: ms,
                  status: z.number().int().optional(),
                  robotsStatus: z.number().int().nullable().optional(),
                  robotsRequestsStarted: z
                    .number()
                    .int()
                    .nonnegative()
                    .optional(),
                  robotsHeadersReceived: z
                    .number()
                    .int()
                    .nonnegative()
                    .optional(),
                  robotsLastRequestMs: optionalMs,
                })
                .optional(),
              scrapingBeeMs: optionalMs,
              otherLane: z
                .object({
                  mode: z.enum(["browser", "request"]),
                  outcome: z.enum(["failed", "cancelled"]),
                  proxyErrorCode: z.string().optional(),
                  unsolvedChallenge: z.boolean().optional(),
                })
                .optional(),
            })
            .optional(),
        })
        .optional(),
      toolExecutionMs: z.array(ms).optional(),
      toolPersistenceMs: optionalMs,
      // The single slowest persistence call of the step, so a slow
      // tool-persistence phase names the stage and tool that took the time.
      longestToolPersistence: z
        .object({
          stage: z.enum(["call", "error", "result"]),
          toolName: z.string(),
          ms,
        })
        .optional(),
      finishStepMs: optionalMs,
      // Part of finishStepMs: speech flushed when an endLoop step stops the turn.
      finishStepSpeechMs: optionalMs,
      prepareMs: optionalMs,
      creditHoldMs: optionalMs,
      preparationBreakdown,
      attempts: z.array(
        z.object({
          /**
           * Route that served this request: the API (ApiProvider value) and
           * the model id sent on the wire. A failover turn holds attempts of
           * several routes, so the turn's model alone does not name it.
           */
          apiProvider: tolerantId,
          providerModel: tolerantId,
          /** Exact broker endpoint requested, even if dispatch was refused. */
          pinnedEndpoint: tolerantId,
          /** The upstream host the route named for this request. */
          servingHost: tolerantId,
          sentAtMs: ms,
          /** Wait in our provider concurrency gate before sentAtMs (ours). */
          providerGateWaitMs: optionalMs,
          /** Size of the request body we uploaded. */
          requestBytes: z
            .number()
            .int()
            .nonnegative()
            .optional()
            .catch(undefined),
          /** Pictures in the request (count only), to rate failures by size. */
          requestImages: z
            .number()
            .int()
            .nonnegative()
            .optional()
            .catch(undefined),
          /** Our event loop was blocked this long before the first output. */
          ownStallMs: tolerantMs,
          headersAtMs: optionalMs,
          httpStatus: z.number().int().optional(),
          firstByteAtMs: optionalMs,
          /** First answer event (text, reasoning or tool input) on the wire. */
          firstOutputAtMs: tolerantMs,
          /** Longest wait between two answer events on this attempt. */
          longestWireOutputGapMs: tolerantMs,
          lastByteAtMs: optionalMs,
          bodyBytes: z.number().int().nonnegative().optional(),
          bodyReadCount: z.number().int().nonnegative().optional(),
          bodyReadWaitMs: optionalMs,
          longestBodyReadWaitMs: optionalMs,
          longestBodyReadStartedAtMs: optionalMs,
          longestBodyReadResult: z.enum(["chunk", "eof", "failed"]).optional(),
          endReason: z
            .enum([
              "eof",
              "cancelled",
              "completed",
              "body-read-failed",
              "no-body",
              "request-failed",
            ])
            .optional(),
          endedAtMs: optionalMs,
        }),
      ),
    }),
  ),
});

export type TurnTimingMetadata = z.infer<typeof turnTimingSchema>;

const failureToken = z.string().regex(/^[\w.:-]{1,80}$/);
/** Why a provider refused a request (provider-failure-detail.ts writes it). */
export const providerFailureDetailSchema = z.object({
  /** Status of the upstream behind a proxy that wraps its error. */
  upstreamStatus: z.number().int().optional(),
  code: failureToken.optional(),
  type: failureToken.optional(),
  /** Sanitized, never request text. */
  message: z.string().max(240).optional(),
  /** The configured route of the refused request. */
  providerRoute: z
    .object({
      model: z.string().min(1).max(200),
      apiProvider: z.string().min(1).max(80),
      providerModel: z.string().min(1).max(200),
    })
    .optional()
    .catch(undefined),
  /** The provider's id of the refused request: finds its error row. */
  requestId: z
    .string()
    .regex(/^[\w.:-]{1,128}$/)
    .optional()
    .catch(undefined),
});
export type ProviderFailureDetail = z.infer<typeof providerFailureDetailSchema>;

const attachmentPreparationSampleSchema = z.object({
  kind: z.enum(["image", "pdf", "audio", "video", "text", "document", "other"]),
  bytes: z.number().nonnegative(),
  firstMessage: z.boolean(),
  modelHasVision: z.boolean().optional(),
  nameMs: ms,
  storageMs: ms,
  conversionMs: ms,
});
export type AttachmentPreparationTiming = z.infer<
  typeof attachmentPreparationSampleSchema
>;

/**
 * Per-turn request timing stored on the turn's credit ledger row
 * (credit_transactions.metadata.turnTiming). Incognito turns persist no
 * message, so this is their only latency record. Numbers, ids, provider names
 * and a refused request's sanitized reason only: never prompts, output, tool
 * targets or other user content.
 */
export const ledgerTurnTimingSchema = z.object({
  version: z.literal(1),
  totalMs: ms,
  firstTextEmittedAtMs: optionalMs,
  firstDeltaPublishedAtMs: tolerantMs,
  firstMeaningfulPartAtMs: optionalMs,
  promptEstimate,
  /**
   * Pre-stream phase durations (access, history, compactionDecision, ...),
   * so a speed change is checkable from SQL like the attempt timing.
   */
  phases: turnPhasesSchema.optional(),
  attachmentPreparation: z
    .object({
      firstTurn: z.boolean().optional(),
      documentHistoryReadMs: optionalMs,
      files: z.array(attachmentPreparationSampleSchema),
      helpers: z.array(
        z.object({
          source: z.enum(["attachment", "tool-media"]),
          modality: z.string(),
          elapsedMs: ms,
          descriptionProviderMs: optionalMs,
          transcriptionProviderMs: optionalMs,
        }),
      ),
    })
    .optional()
    .catch(undefined),
  messageEmbedWaitMs: tolerantMs,
  vectorSearchMs: tolerantMs,
  attempts: z.array(
    z.object({
      step: z.number().int().nonnegative(),
      apiProvider: z.string().optional(),
      providerModel: z.string().optional(),
      /** The provider's id for this request (response header), if sent. */
      providerRequestId: z.string().optional(),
      sentAtMs: ms,
      headersAtMs: optionalMs,
      httpStatus: z.number().int().optional(),
      firstByteAtMs: optionalMs,
      firstOutputAtMs: optionalMs,
      endedAtMs: optionalMs,
      endReason: z.string().optional(),
      /** Wait in our provider concurrency gate before sentAtMs (ours). */
      providerGateWaitMs: optionalMs,
      /** Size of the request body we uploaded. */
      requestBytes: z.number().int().nonnegative().optional().catch(undefined),
      /** Pictures in the request (count only). */
      requestImages: z.number().int().nonnegative().optional().catch(undefined),
      /** Our event loop was blocked this long before the first output (ours). */
      ownStallMs: tolerantMs,
      /** The provider's reason for a refused request, without request text. */
      failure: providerFailureDetailSchema.optional(),
    }),
  ),
});

export type LedgerTurnTiming = z.infer<typeof ledgerTurnTimingSchema>;
