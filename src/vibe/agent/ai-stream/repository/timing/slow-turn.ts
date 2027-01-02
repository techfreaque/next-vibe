/** Which parts of a finished turn were slow. */
import { ApiProvider } from "../../../models/models";
import type { ChatModelId } from "../../models";
import {
  MODEL_FIRST_OUTPUT_P99_MS,
  MODEL_STEP_P99_MS,
  OPENUNCENSORED_TIMING_P99,
  SLOW_GENERATION_MS,
  SLOW_PHASE_MS,
} from "./expected-times";
import { dominantSlowVendors, SlowPhases } from "./slow-phases";
import { considerStep } from "./slow-steps";
import { steadyBridgeVendor } from "./steady-generation";
import {
  bridgeCallsByTime,
  MESSAGE_EMBED_WAIT_STAGE,
  type TurnEvidence,
} from "./turn-evidence";
import type { TurnTimingMetadata } from "./turn-timing-schema";

export function findSlowPhases(
  timing: TurnTimingMetadata,
  evidence: TurnEvidence,
  model: ChatModelId,
  provider: string,
): SlowPhases {
  const slow = new SlowPhases(provider);
  considerPhases(timing, evidence, slow);
  const upstreamP99 =
    provider === "openuncensored"
      ? OPENUNCENSORED_TIMING_P99.get(model)
      : undefined;
  const generationMs = Math.max(
    SLOW_GENERATION_MS,
    upstreamP99?.generationMs ?? 0,
    MODEL_STEP_P99_MS.get(model) ?? 0,
  );
  const firstByteMs = Math.max(SLOW_PHASE_MS, upstreamP99?.firstByteMs ?? 0);
  const firstOutputMs = Math.max(
    firstByteMs,
    MODEL_FIRST_OUTPUT_P99_MS.get(model) ?? 0,
  );
  const thresholds = { generationMs, firstByteMs, firstOutputMs };
  for (const step of timing.steps) {
    considerStep(step, evidence, thresholds, provider, slow);
  }
  return slow;
}

/** The work before the first step, and a step that was prepared but never sent. */
function considerPhases(
  timing: TurnTimingMetadata,
  evidence: TurnEvidence,
  slow: SlowPhases,
): void {
  const bridgeCalls = bridgeCallsByTime(evidence);
  for (const [phase, ms] of Object.entries(timing.phases)) {
    // The hub waits for an attended chat's choice before dispatching any
    // summary request. Keep that duration in the turn evidence.
    if (phase === "compactionChoiceWait") {
      continue;
    }
    if (phase === "compaction") {
      slow.considerCompaction(phase, ms, evidence.initialCompactionProviders);
      continue;
    }
    if (phase === "attachmentBridge") {
      // Bridge calls run in parallel. Use the critical call's total wait
      // for the local overhead and the separate measurements per vendor.
      const criticalCall = bridgeCalls[0];
      const bridgeOwnMs =
        ms === undefined ? undefined : ms - (criticalCall?.providerMs ?? 0);
      slow.consider(phase, bridgeOwnMs);
      for (const call of bridgeCalls) {
        const providerTotalMs = call.providerMs ?? 0;
        const ownDominates = call.elapsedMs - providerTotalMs > providerTotalMs;
        // A slow bridge can spend most of its time before dispatch, even
        // though neither its overhead nor the provider crosses the threshold.
        if (
          call === criticalCall &&
          ownDominates &&
          providerTotalMs < SLOW_PHASE_MS
        ) {
          slow.consider(phase, call.elapsedMs);
        }
        for (const [vendor, providerMs] of dominantSlowVendors(
          Object.entries(call.providerMsByVendor ?? {}),
          SLOW_PHASE_MS,
        )) {
          if (ownDominates && providerMs < SLOW_PHASE_MS) {
            continue;
          }
          // Rate every vendor wait, also one just under the threshold
          // that our own overhead pushed over it (prod 2026-12-18
          // INa-HcF-H8LKzBG6: 820 tokens in 19.8 s plus 3 s own work).
          const steadyBridge = steadyBridgeVendor(call, vendor, providerMs);
          if (steadyBridge) {
            slow.steady.push(steadyBridge);
            continue;
          }
          slow.consider(phase, call.elapsedMs, {
            upstreamMs: providerMs,
            vendor,
            reportOwn: false,
            bridgeCall: call,
          });
        }
      }
      continue;
    }
    slow.consider(phase, ms, {
      upstreamMs:
        phase === "systemPrompt"
          ? evidence.systemPromptStages.get(MESSAGE_EMBED_WAIT_STAGE)
          : undefined,
      vendor: phase === "systemPrompt" ? ApiProvider.OPENROUTER : undefined,
    });
  }
  slow.consider("ws-publish", timing.firstDeltaPublishQueueMs);
  const unsent = timing.unsentStepPreparation;
  if (unsent) {
    const compactionMs = unsent.preparationBreakdown?.compaction ?? 0;
    const choiceWaitMs = unsent.preparationBreakdown?.compactionChoiceWait ?? 0;
    slow.considerCompaction(
      "step-compaction",
      compactionMs - choiceWaitMs,
      evidence.stepCompactionProviders.get(unsent.index) ?? [],
      unsent.index,
      false,
    );
    slow.consider("step-preparation", (unsent.prepareMs ?? 0) - compactionMs, {
      stepIndex: unsent.index,
      upstreamMs: unsent.preparationBreakdown?.cortexEmbedWait,
      vendor: ApiProvider.OPENROUTER,
    });
  }
  slow.consider("step-credit-hold", unsent?.creditHoldMs, {
    stepIndex: unsent?.index,
  });
}
