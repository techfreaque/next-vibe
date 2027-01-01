/** Reads the answer stream: every part goes to the module that keeps it. */

import "server-only";

import type { APICallError, RetryError, TextStreamPart, ToolSet } from "ai";
import { NoOutputGeneratedError } from "ai";

import { ApiProvider } from "../../../models/models";
import {
  ATTEMPT_REPLACED_MARKER_KEY,
  attemptReplacedMarkerSchema,
  MALFORMED_TOOL_CALL_RETRY_RULE,
  PROVIDER_BUSY_RETRY_RULE,
  ROUTE_FAILOVER_RULE,
  UPSTREAM_BODY_READ_RETRY_RULE,
} from "../../providers/openrouter/replacement-attempts";
import { openCancellableStreamReader } from "../../providers/wire/cancellable-reader";
import { takeStreamFailureReceipt } from "../../providers/wire/provider-failure-receipt";
import { toolInputPreviewSchema } from "../../providers/wire/tool-call-delta-buffer";
import {
  readNanoGptRouteFailover,
  readNanoGptStreamReceiptId,
} from "../../providers/wire/upstream-cost";
import type { RunMeter } from "../billing/run-meter";
import {
  readOpenRouterGenerationId,
  readRawStreamResponseId,
} from "../errors/cut-off-cost";
import { reportProviderErrorPart } from "../errors/provider-error-part";
import type { ActiveLoopPhase } from "../run-state/active-loops";
import { LocalStreamRuns } from "../run-state/local-stream-runs";
import { onFilePart } from "../tools/media-parts";
import type { StepToolCalls } from "../tools/step-tool-calls";
import type { ToolInputPreviews } from "../tools/tool-input-previews";
import { abortReasonAsError, runAbortHandler } from "./abort-turn";
import type { ConsumedSteps } from "./consumed-steps";
import { onFinishStep } from "./finish-stream-step";
import type { ModelRun } from "./model-run";
import type { StreamLoopParams, StreamLoopState } from "./state";
import type { SentPrompt } from "./state";
import type { AnswerText } from "./text-parts";

/** The first part of an answer that a reader can use: text or a tool call. */
function startsAnswer(part: TextStreamPart<ToolSet>): boolean {
  return part.type === "text-delta"
    ? part.text.trim() !== ""
    : part.type === "tool-input-start" ||
        part.type === "tool-call" ||
        part.type === "file";
}

export class StreamParts {
  private readonly p: StreamLoopParams;

  constructor(
    private readonly loop: StreamLoopState,
    private readonly text: AnswerText,
    private readonly toolInputPreviews: ToolInputPreviews,
    private readonly toolCalls: StepToolCalls,
    private readonly meter: RunMeter,
    private readonly consumedSteps: ConsumedSteps,
    private readonly sent: SentPrompt,
  ) {
    this.p = loop.p;
  }

  private stepFailoverRoute: string | undefined;
  private receivedStreamFailureReceipt = false;
  /**
   * A repeat of a broken attempt runs and the broken text is still shown.
   * Holds what the repeat sent before its first text or tool call.
   */
  private repeat: { rule: string; held: TextStreamPart<ToolSet>[] } | null =
    null;
  /** The provider's last HTTP failure: the SDK may hide it behind its own error. */
  lastProviderHttpError: APICallError | RetryError | null = null;

  /** Reads one model run to its end. `terminated`: the turn is already closed. */
  async pump(
    streamResult: ModelRun["result"],
    setPhase: (phase: ActiveLoopPhase) => void,
    stepOffset: number,
  ): Promise<{ sawFinish: boolean; terminated: boolean }> {
    const { ctx, logger, streamAbortController, ttsHandler } = this.p;
    const reader = openCancellableStreamReader(
      streamResult.fullStream,
      streamAbortController.signal,
      (error) => {
        logger.warn("[AI Stream] SDK stream cancellation failed", {
          runId: ctx.streamRunId ?? ctx.preGeneratedAssistantMessageId,
          errorName: error instanceof Error ? error.name : typeof error,
        });
      },
    );
    let sawFinish = false;
    this.consumedSteps.start(stepOffset);
    try {
      for (
        let next = await reader.read();
        !next.done;
        next = await reader.read()
      ) {
        const part = next.value;
        // Eagerly bail out if the stream was cancelled — do not drain buffered
        // parts that the AI provider already sent. Without this check the SDK
        // keeps yielding already-buffered tokens even after abort fires.
        if (streamAbortController.signal.aborted) {
          // oxlint-disable-next-line restricted/restricted-syntax -- Throw is required here to escape the for-await loop cleanly and reach the catch block that calls runAbortHandler
          throw new DOMException("Stream aborted", "AbortError");
        }
        sawFinish ||= part.type === "finish";
        if (
          part.type === "text-start" ||
          part.type === "text-delta" ||
          part.type === "reasoning-start" ||
          part.type === "reasoning-delta" ||
          part.type === "tool-input-start" ||
          part.type === "tool-input-delta" ||
          part.type === "tool-call" ||
          part.type === "file"
        ) {
          ctx.firstPartTime ??= Date.now();
          this.p.timing?.receivedPart();
        }
        const { shouldAbort } = await this.onPart(part, setPhase);
        setPhase("streaming");

        if (shouldAbort) {
          // Stream was intentionally aborted (e.g. REMOTE_TOOL_WAIT, endLoop).
          // Run the abort handler now - the loop exits via 'return', not via an
          // exception, so the catch below will NOT fire. The handler sets
          // thread → "waiting" for REMOTE_TOOL_WAIT so clearStreamingState (in
          // the orchestrator's finally) sees the state and skips.
          if (streamAbortController.signal.aborted && !ctx.abortHandled) {
            setPhase("terminal");
            await runAbortHandler(
              this.loop,
              abortReasonAsError(streamAbortController.signal.reason),
            );
            ctx.abortHandled = true;
          }
          return { sawFinish, terminated: true };
        }
      }
    } catch (streamError) {
      setPhase("terminal");
      // Cancel TTS generation immediately to avoid wasting API calls + credits
      if (ttsHandler) {
        ttsHandler.cancel();
      }

      // If the stream was intentionally aborted, run the abort handler for
      // cleanup (save partial content, deduct credits, emit interruption
      // message). Idempotent via ctx.abortHandled.
      if (streamAbortController.signal.aborted) {
        const abortError = abortReasonAsError(
          streamAbortController.signal.reason,
        );

        if (!ctx.abortHandled) {
          await runAbortHandler(this.loop, abortError);
          ctx.abortHandled = true;
        } else {
          logger.debug(
            "[AI Stream] Swallowing post-abort error (already handled)",
            {
              abortReason: abortError.message,
              errorName:
                streamError instanceof Error ? streamError.name : "unknown",
              errorMessage:
                streamError instanceof Error
                  ? streamError.message
                  : String(streamError),
            },
          );
        }
        return { sawFinish, terminated: true };
      }

      // Non-abort error: try the abort handler (handles e.g. "Client disconnected")
      if (streamError instanceof Error) {
        const { wasHandled } = await runAbortHandler(this.loop, streamError);
        if (wasHandled) {
          ctx.abortHandled = true;
          return { sawFinish, terminated: true };
        }
      }

      // Not an abort error, re-throw to the error handler of the turn (errors.ts)
      // oxlint-disable-next-line restricted/restricted-syntax -- Re-throw is necessary here to reach the error handler of the turn
      throw streamError;
    } finally {
      reader.close();
      this.toolInputPreviews.discard();
      this.loop.fallbackToolOutputs.close();
      this.consumedSteps.close();
    }
    return { sawFinish, terminated: false };
  }

  /**
   * Process a single stream part and update context
   */
  private async onPart(
    part: TextStreamPart<ToolSet>,
    setPhase: (phase: ActiveLoopPhase) => void,
  ): Promise<{ shouldAbort: boolean }> {
    const { ctx } = this.p;

    if (
      this.p.modelConfig.apiProvider === ApiProvider.OPENUNCENSORED &&
      (part.type === "text-start" ||
        part.type === "reasoning-start" ||
        part.type === "tool-input-start")
    ) {
      const metadata = part.providerMetadata?.[ApiProvider.OPENUNCENSORED];
      const routeFailover = metadata?.["routeFailover"];
      if (typeof routeFailover === "string") {
        this.stepFailoverRoute = routeFailover;
      }
      const requestId = metadata?.["requestId"];
      if (!this.stepFailoverRoute || routeFailover === this.stepFailoverRoute) {
        ctx.activeProviderRequestId =
          typeof requestId === "string" ? requestId : null;
      }
    }

    // Output of the request in flight sizes its hold once tools start
    // running (a nested sub-agent must not find the whole pool held).
    if (part.type === "text-delta" || part.type === "reasoning-delta") {
      ctx.stepStreamedOutputChars += part.text.length;
      this.meter.holds.noteOutput(part.text.length);
      this.p.timing?.recordOutputChars(
        part.type === "text-delta" ? "text" : "reasoning",
        part.text.length,
      );
    } else if (part.type === "tool-input-delta") {
      ctx.stepStreamedOutputChars += part.delta.length;
      this.meter.holds.noteOutput(part.delta.length);
      this.p.timing?.recordOutputChars("toolInput", part.delta.length);
    } else if (
      part.type === "tool-call" &&
      !Object.hasOwn(this.p.tools ?? {}, part.toolName)
    ) {
      // The loop can execute a discovered tool that was not in the SDK's
      // tool set. That fallback does not go through SDK tool execution.
      await this.meter.holds.toolPhaseStarted();
    }

    // Raw chunks carry retry markers and the active provider receipt id.
    // They must not reach the inline-think flush below.
    if (part.type === "raw") {
      this.onRawPart(part);
      return { shouldAbort: false };
    }
    if (this.repeat) {
      const { rule, held } = this.repeat;
      if (part.type === "error" || part.type === "start-step") {
        // The repeat brought no answer: the half one stays, with its note.
        this.repeat = null;
      } else if (startsAnswer(part) || part.type === "finish-step") {
        this.repeat = null;
        this.takeBackShownText(rule);
        for (const heldPart of held) {
          await this.handlePart(heldPart, setPhase);
        }
      } else {
        held.push(part);
        return { shouldAbort: false };
      }
    }
    return await this.handlePart(part, setPhase);
  }

  private async handlePart(
    part: TextStreamPart<ToolSet>,
    setPhase: (phase: ActiveLoopPhase) => void,
  ): Promise<{ shouldAbort: boolean }> {
    const { ctx, streamAbortController, ttsHandler } = this.p;
    if (part.type === "start-step") {
      this.receivedStreamFailureReceipt = false;
      this.text.startStep();
      this.stepFailoverRoute = undefined;
      ctx.stepStreamedOutputChars = 0;
    } else if (part.type === "text-start" || part.type === "text-delta") {
      this.text.providerTextStarted();
    }

    // Any other non-text part ends the text run, before the part is handled.
    if (part.type === "text-end") {
      await this.text.endBlock();
    } else if (part.type !== "text-delta" && part.type !== "text-start") {
      await this.text.endRun();
    }

    if (
      part.type === "text-start" ||
      part.type === "reasoning-start" ||
      (part.type === "tool-call" && !ctx.currentAssistantMessageId)
    ) {
      await this.placeNativeSteers();
    }

    if (part.type === "tool-input-start") {
      const alreadyPreviewed = this.toolInputPreviews.has(part.id);
      if (!alreadyPreviewed) {
        this.toolInputPreviews.show(`sdk:${part.id}`, part.id, part.toolName);
      }
      return { shouldAbort: false };
    }

    if (part.type === "file") {
      await onFilePart(this.loop, part.file);
      return { shouldAbort: false };
    }

    if (part.type === "finish-step") {
      this.toolInputPreviews.discard();
      // In stream order with the step's deltas: the step is reported now.
      ctx.stepStreamedOutputChars = 0;
      setPhase("step-finalization");
      const { shouldAbort } = await this.onFinishStep();
      this.consumedSteps.finishStep();

      // Flush and reset TTS between steps so the generationChain doesn't grow
      // unboundedly across a multi-step run. Each step gets a clean chain;
      // audio for step N is fully emitted before step N+1 starts.
      // On abort we skip this - completion (complete()) handles the final flush.
      if (!shouldAbort && ttsHandler) {
        setPhase("speech");
        await ttsHandler.flush();
        ttsHandler.reset();
      }

      return { shouldAbort };
    }

    if (part.type === "text-delta") {
      // Once a tool in this step requires confirmation, discard any subsequent
      // text-deltas in the same step. The AI often emits follow-up text after
      // tool calls (e.g. "Waiting for your approval...") - we don't want this
      // persisted since the stream will stop at finish-step and the confirm flow
      // takes over. Do NOT abort the stream here - let the step finish naturally.
      if (ctx.stepHasToolsAwaitingConfirmation) {
        return { shouldAbort: false };
      }
      await this.text.push(part.text);
      return { shouldAbort: streamAbortController.signal.aborted };
    }

    if (part.type === "reasoning-start") {
      await this.text.reasoningStart();
      return { shouldAbort: false };
    }

    if (part.type === "reasoning-delta") {
      this.text.reasoningDelta(part.text, part.providerMetadata);
      return { shouldAbort: false };
    }

    if (part.type === "reasoning-end") {
      this.text.reasoningEnd();
      return { shouldAbort: false };
    }

    if (part.type === "tool-call") {
      setPhase("tool-persistence");
      await this.toolCalls.called(part);
      return { shouldAbort: false };
    }

    if (part.type === "tool-error") {
      setPhase("tool-persistence");
      await this.toolCalls.failed(part);
      return { shouldAbort: false };
    }

    if (part.type === "tool-result") {
      setPhase("tool-persistence");
      return await this.toolCalls.finished(part);
    }

    if (part.type === "error") {
      const rawError = "error" in part ? part.error : undefined;
      // The SDK may append an empty-output part after a concrete upstream
      // failure. Keep the upstream cause for the error card and the run result.
      if (
        NoOutputGeneratedError.isInstance(rawError) &&
        ctx.lastProviderErrorText !== null
      ) {
        return { shouldAbort: false };
      }
      this.lastProviderHttpError = reportProviderErrorPart(
        this.p,
        part,
        this.sent,
        this.receivedStreamFailureReceipt,
      );
      this.receivedStreamFailureReceipt = false;
    }

    return { shouldAbort: false };
  }

  /** What a provider wrapper or the wire says beside the answer: receipts, retries, routes. */
  private onRawPart(
    part: Extract<TextStreamPart<ToolSet>, { type: "raw" }>,
  ): void {
    const { ctx } = this.p;
    if (takeStreamFailureReceipt(part.rawValue)) {
      this.receivedStreamFailureReceipt = true;
    }
    const preview = toolInputPreviewSchema.safeParse(part.rawValue);
    if (preview.success) {
      if (preview.data) {
        this.toolInputPreviews.show(
          `buffer:${preview.data.index}`,
          preview.data.id,
          preview.data.name,
        );
      } else {
        this.toolInputPreviews.discard();
      }
      return;
    }
    // The request in flight's generation id: a step cut off by a stop is
    // priced from OpenRouter's generation stats (abort-turn.ts).
    if (
      this.p.modelConfig.apiProvider === ApiProvider.OPENROUTER &&
      ctx.activeProviderRequestId === null
    ) {
      ctx.activeProviderRequestId = readOpenRouterGenerationId(part);
    } else if (
      this.p.modelConfig.apiProvider !== ApiProvider.OPENROUTER &&
      this.p.modelConfig.apiProvider !== ApiProvider.OPENUNCENSORED &&
      this.p.modelConfig.apiProvider !== ApiProvider.NANO_GPT &&
      ctx.activeProviderRequestId === null
    ) {
      ctx.activeProviderRequestId = readRawStreamResponseId(part);
    }
    const retry = attemptReplacedMarkerSchema.safeParse(part.rawValue);
    if (retry.success) {
      this.onProviderRetry(retry.data[ATTEMPT_REPLACED_MARKER_KEY].rule);
    }
    this.stepFailoverRoute =
      readNanoGptRouteFailover(part.rawValue) ?? this.stepFailoverRoute;
    if (
      this.p.modelConfig.apiProvider === ApiProvider.NANO_GPT ||
      this.stepFailoverRoute?.startsWith("nano-gpt:")
    ) {
      const receiptId = readNanoGptStreamReceiptId(part.rawValue);
      if (receiptId !== undefined) {
        ctx.activeProviderRequestId = receiptId;
      }
    }
  }

  /**
   * A message sent while a native run works goes where the run reads it: below
   * what it has written so far, above the text that starts now.
   */
  private async placeNativeSteers(): Promise<void> {
    const { ctx, threadId, user, logger, nativeSession } = this.p;
    const run = nativeSession && LocalStreamRuns.get(threadId);
    if (!run?.native || run.runId !== this.p.toolExecutionContext.streamRunId) {
      return;
    }
    const { flushLocalNativeChatSteers } =
      await import("../../providers/native-agent/chat-lifecycle/steer");
    run.placedSteers ??= new Set();
    const last = await flushLocalNativeChatSteers(
      run.native.key,
      user,
      logger,
      { messageId: ctx.currentParentId, placed: run.placedSteers },
    );
    if (last) {
      await this.text.close();
      this.loop.advanceTip(last);
    }
  }

  /**
   * A provider attempt failed and a repeat follows: forget the attempt. Answer
   * text it had shown stays until the repeat brings its own (`repeat`).
   */
  private onProviderRetry(rule: string): void {
    this.toolInputPreviews.discard();
    const { ctx } = this.p;
    // The dropped attempt's receipt id no longer identifies the stream in
    // flight; clear it so the replacement attempt's id is captured next.
    ctx.activeProviderRequestId = null;
    ctx.lastProviderErrorRecorded = false;
    // A logged failure belongs to the dropped attempt, not to the next one.
    this.receivedStreamFailureReceipt = false;
    // The dropped attempt is absorbed provider cost, not the cut-off step.
    ctx.stepStreamedOutputChars = 0;
    ctx.dbWriter.stepAttempt++;
    if (ctx.stepHasAnswerText) {
      this.repeat = { rule, held: [] };
    } else {
      this.takeBackShownText(rule);
    }
  }

  private takeBackShownText(rule: string): void {
    const { ctx, logger } = this.p;
    // Discard a half-parsed inline <think> of the dropped attempt.
    ctx.inlineThink.flush();
    const messageId = ctx.currentAssistantMessageId;
    const keptChars = this.text.restoreStepStart();
    if (keptChars === null) {
      return;
    }
    logger.info(
      rule === UPSTREAM_BODY_READ_RETRY_RULE
        ? "[AI Stream] Interrupted provider attempt replaced by retry"
        : rule === MALFORMED_TOOL_CALL_RETRY_RULE
          ? "[AI Stream] Malformed tool-call attempt replaced by retry"
          : rule === PROVIDER_BUSY_RETRY_RULE
            ? "[AI Stream] Busy provider attempt replaced by retry"
            : rule === ROUTE_FAILOVER_RULE
              ? "[AI Stream] Dropped provider attempt replaced by the model's next route"
              : "[AI Stream] Provider attempt replaced by retry",
      {
        messageId,
        keptChars,
      },
    );
  }

  /**
   * Process finish-step event and handle tool confirmation checks.
   */
  private async onFinishStep(): Promise<{ shouldAbort: boolean }> {
    const finish = this.p.timing?.finishStep();
    try {
      return await onFinishStep(this.loop);
    } finally {
      finish?.();
    }
  }
}
