import "server-only";

import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import type { EndpointLogger } from "next-vibe/logger/types";
import { loggedToolName } from "next-vibe/platforms/ai/tool-arguments";
import { z } from "zod";

import type { ChatModelId } from "../../models";
import type { TurnTimingMetadata } from "./turn-timing-schema";

type Phase = keyof TurnTimingMetadata["phases"];
type Step = TurnTimingMetadata["steps"][number];
type Attempt = Step["attempts"][number];
type PreparationPhase = keyof NonNullable<Step["preparationBreakdown"]>;

const MAX_TIMED_STEPS = 64;
const MAX_TIMED_ATTEMPTS = 8;
const SLOW_PHASE_MS = 20_000;
const wrappedTargetSchema = z.object({ toolName: z.string() });

export class TurnTiming {
  private readonly phases: TurnTimingMetadata["phases"] = {};
  private readonly activePhases = new Map<Phase, number>();
  private readonly steps: Step[] = [];
  private producerStep: Step | undefined;
  private consumerStep = 0;
  private nextStepPreparation: TurnTimingMetadata["unsentStepPreparation"];
  private firstTextEmittedAtMs: number | undefined;
  private firstMeaningfulPartAtMs: number | undefined;
  private firstDeltaQueuedAtMs: number | undefined;
  private firstDeltaPublishedAtMs: number | undefined;
  private reportLatePublication:
    | ((publishedAtMs: number, queueMs: number) => void)
    | undefined;

  constructor(
    private readonly startedAt: number,
    httpReceivedAt?: number,
  ) {
    if (httpReceivedAt !== undefined) {
      this.phases.httpIntake = Math.round(startedAt - httpReceivedAt);
      this.startedAt = httpReceivedAt;
    }
  }

  private offset(): number {
    return Math.round(performance.now() - this.startedAt);
  }

  phase(phase: Phase): () => void {
    const start = performance.now();
    this.activePhases.set(phase, start);
    return (): void => {
      this.activePhases.delete(phase);
      this.phases[phase] =
        (this.phases[phase] ?? 0) + Math.round(performance.now() - start);
    };
  }

  startStep(index: number): void {
    if (index >= MAX_TIMED_STEPS) {
      this.producerStep = undefined;
      return;
    }
    const previous = this.steps.at(-1);
    const startedAtMs = this.offset();
    const preparation =
      this.nextStepPreparation?.index === index
        ? this.nextStepPreparation
        : undefined;
    this.nextStepPreparation = undefined;
    const step: Step = { ...preparation, index, startedAtMs, attempts: [] };
    if (previous?.sdkEndedAtMs !== undefined) {
      step.betweenStepsMs = startedAtMs - previous.sdkEndedAtMs;
      step.betweenStepsUnattributedMs = Math.max(
        0,
        step.betweenStepsMs - (step.prepareMs ?? 0) - (step.creditHoldMs ?? 0),
      );
    }
    this.steps.push(step);
    this.producerStep = step;
  }

  startAttempt():
    | {
        headers: (status: number) => void;
        observeRead: (bytes: number, waitMs: number) => void;
        end: (reason: NonNullable<Attempt["endReason"]>) => void;
      }
    | undefined {
    const step = this.producerStep;
    if (!step || step.attempts.length >= MAX_TIMED_ATTEMPTS) {
      return undefined;
    }
    const attempt: Attempt = { sentAtMs: this.offset() };
    step.attempts.push(attempt);
    return {
      headers: (status) => {
        attempt.headersAtMs = this.offset();
        attempt.httpStatus = status;
      },
      observeRead: (bytes, waitMs) => {
        if (attempt.endedAtMs !== undefined) {
          return;
        }
        attempt.bodyReadCount = (attempt.bodyReadCount ?? 0) + 1;
        attempt.bodyBytes = (attempt.bodyBytes ?? 0) + bytes;
        attempt.longestBodyReadWaitMs = Math.max(
          attempt.longestBodyReadWaitMs ?? 0,
          Math.round(waitMs),
        );
        if (bytes > 0) {
          attempt.firstByteAtMs ??= this.offset();
        }
      },
      end: (reason) => {
        if (attempt.endedAtMs === undefined) {
          attempt.endedAtMs = this.offset();
          attempt.endReason = reason;
        }
      },
    };
  }

  sdkStepEnded(
    index: number,
    durationMs: number,
    providerMs: number,
    tools: Readonly<Record<string, number>>,
    toolCalls: readonly {
      readonly toolCallId: string;
      readonly toolName: string;
      readonly input: Parameters<typeof wrappedTargetSchema.safeParse>[0];
    }[] = [],
  ): void {
    const step = this.steps[index];
    if (step) {
      if (this.producerStep === step) {
        this.producerStep = undefined;
      }
      step.sdkEndedAtMs = this.offset();
      step.sdkStepMs = Math.round(durationMs);
      step.sdkProviderMs = Math.round(providerMs);
      const times = Object.values(tools);
      step.toolCount = times.length;
      step.longestToolMs = Math.round(Math.max(0, ...times));
      step.toolExecutionMs = times.slice(0, 32).map((ms) => Math.round(ms));
      if (step.longestToolMs >= SLOW_PHASE_MS) {
        const slowest = toolCalls.find(
          (call) =>
            Object.hasOwn(tools, call.toolCallId) &&
            Math.round(tools[call.toolCallId] ?? 0) === step.longestToolMs,
        );
        if (slowest) {
          const wrappedTarget =
            slowest.toolName === EXECUTE_TOOL_ALIAS
              ? wrappedTargetSchema.safeParse(slowest.input).data?.toolName
              : undefined;
          step.longestToolName = loggedToolName(slowest.toolName);
          step.longestToolTarget = wrappedTarget
            ? loggedToolName(wrappedTarget)
            : undefined;
        }
      }
    }
  }

  receivedPart(): void {
    this.firstMeaningfulPartAtMs ??= this.offset();
    const step = this.steps[this.consumerStep];
    if (step) {
      step.meaningfulPartAtMs ??= this.offset();
    }
  }

  emittedText(): void {
    this.firstTextEmittedAtMs ??= this.offset();
    const step = this.steps[this.consumerStep];
    if (step) {
      step.textEmittedAtMs ??= this.offset();
    }
  }

  observePublish(event: string): (() => void) | undefined {
    if (event !== "content-delta" || this.firstDeltaQueuedAtMs !== undefined) {
      return undefined;
    }
    const queuedAtMs = this.offset();
    this.firstDeltaQueuedAtMs = queuedAtMs;
    return (): void => {
      const publishedAtMs = this.offset();
      this.firstDeltaPublishedAtMs = publishedAtMs;
      this.reportLatePublication?.(publishedAtMs, publishedAtMs - queuedAtMs);
    };
  }

  toolPersistence(): () => void {
    const step = this.steps[this.consumerStep];
    const start = performance.now();
    return (): void => {
      if (step) {
        step.toolPersistenceMs =
          (step.toolPersistenceMs ?? 0) + Math.round(performance.now() - start);
      }
    };
  }

  // The SDK can prepare a new step while the consumer still persists the
  // previous one. Attribute consumer-side work to the consumed step.
  finishStep(): () => void {
    const step = this.steps[this.consumerStep++];
    const start = performance.now();
    return (): void => {
      if (step) {
        step.finishStepMs = Math.round(performance.now() - start);
      }
    };
  }

  stepPreparation(
    index: number,
    phase: "prepareMs" | "creditHoldMs",
  ): (() => void) | undefined {
    if (index >= MAX_TIMED_STEPS) {
      return undefined;
    }
    const preparation: NonNullable<TurnTimingMetadata["unsentStepPreparation"]> =
      this.nextStepPreparation?.index === index
        ? this.nextStepPreparation
        : { index };
    this.nextStepPreparation = preparation;
    const start = performance.now();
    return (): void => {
      preparation[phase] = Math.round(performance.now() - start);
    };
  }

  stepPreparationPhase(
    index: number,
    phase: PreparationPhase,
  ): (() => void) | undefined {
    const preparation = this.nextStepPreparation;
    if (preparation?.index !== index) {
      return undefined;
    }
    const start = performance.now();
    return (): void => {
      preparation.preparationBreakdown ??= {};
      preparation.preparationBreakdown[phase] = Math.round(
        performance.now() - start,
      );
    };
  }

  snapshot(): TurnTimingMetadata {
    const phases = { ...this.phases };
    const now = performance.now();
    for (const [phase, startedAt] of this.activePhases) {
      phases[phase] = (phases[phase] ?? 0) + Math.round(now - startedAt);
    }
    return {
      version: 1,
      totalMs: this.offset(),
      firstTextEmittedAtMs: this.firstTextEmittedAtMs,
      firstMeaningfulPartAtMs: this.firstMeaningfulPartAtMs,
      firstDeltaPublishedAtMs: this.firstDeltaPublishedAtMs,
      unsentStepPreparation: structuredClone(this.nextStepPreparation),
      firstDeltaPublishQueueMs:
        this.firstDeltaPublishedAtMs !== undefined &&
        this.firstDeltaQueuedAtMs !== undefined
          ? this.firstDeltaPublishedAtMs - this.firstDeltaQueuedAtMs
          : undefined,
      phases,
      steps: structuredClone(this.steps),
    };
  }

  log(
    logger: EndpointLogger,
    model: ChatModelId,
    provider: string,
    runId: string | undefined,
  ): void {
    const timing = this.snapshot();
    logger.info("[AI Stream] Turn timing", { model, provider, runId, timing });
    if (
      this.firstDeltaQueuedAtMs !== undefined &&
      this.firstDeltaPublishedAtMs === undefined
    ) {
      this.reportLatePublication = (
        firstDeltaPublishedAtMs,
        firstDeltaPublishQueueMs,
      ): void => {
        const evidence = {
          runId,
          firstDeltaPublishedAtMs,
          firstDeltaPublishQueueMs,
        };
        logger.info("[AI Stream] First delta published", {
          model,
          provider,
          ...evidence,
        });
        if (firstDeltaPublishQueueMs >= SLOW_PHASE_MS) {
          logger.warn("[AI Stream] Slow turn phase", {
            model,
            provider,
            slowPhase: "ws-publish",
            slowTurnTiming: evidence,
          });
        }
      };
    }
    let slowPhase: string | undefined;
    let slowPhaseMs = SLOW_PHASE_MS;
    let slowStepIndex: number | undefined;
    let slowAttemptIndex: number | undefined;
    const consider = (
      phase: string,
      ms: number | undefined,
      stepIndex?: number,
      attemptIndex?: number,
    ): void => {
      if (ms !== undefined && ms >= slowPhaseMs) {
        slowPhase = phase;
        slowPhaseMs = ms;
        slowStepIndex = stepIndex;
        slowAttemptIndex = attemptIndex;
      }
    };
    for (const [phase, ms] of Object.entries(timing.phases)) {
      consider(phase, ms);
    }
    consider("ws-publish", timing.firstDeltaPublishQueueMs);
    const unsent = timing.unsentStepPreparation;
    consider("step-preparation", unsent?.prepareMs, unsent?.index);
    consider("step-credit-hold", unsent?.creditHoldMs, unsent?.index);
    for (const step of timing.steps) {
      consider("between-steps", step.betweenStepsUnattributedMs, step.index);
      consider("tool-execution", step.longestToolMs, step.index);
      consider("step-preparation", step.prepareMs, step.index);
      consider("step-credit-hold", step.creditHoldMs, step.index);
      consider("step-finalization", step.finishStepMs, step.index);
      consider("tool-persistence", step.toolPersistenceMs, step.index);
      if (step.sdkProviderMs !== undefined && step.sdkProviderMs >= 60_000) {
        consider("provider-stream", step.sdkProviderMs, step.index);
      }
      for (const [attemptIndex, attempt] of step.attempts.entries()) {
        const firstResponse =
          attempt.firstByteAtMs ?? attempt.headersAtMs ?? attempt.endedAtMs;
        if (firstResponse !== undefined) {
          consider(
            "provider-response",
            firstResponse - attempt.sentAtMs,
            step.index,
            attemptIndex,
          );
        }
      }
    }
    if (slowPhase) {
      logger.warn("[AI Stream] Slow turn phase", {
        model,
        provider,
        slowPhase,
        slowTurnTiming: { runId, slowPhaseMs, slowStepIndex, slowAttemptIndex, timing },
      });
    }
  }
}
