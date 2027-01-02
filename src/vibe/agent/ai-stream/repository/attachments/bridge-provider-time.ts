/**
 * Model request time inside one tracked attachment bridge call, for the AI
 * turn's slow-phase classification (turn-timing.ts). Bridge calls run in
 * parallel, so each tracked call carries its own meter in async context;
 * runBridgeChain adds the duration of every model attempt it made.
 */
import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import type { MediaProviderAttempt } from "../../../media/shared/media-tool-timing";
import type { BridgeAttemptRecord } from "./bridge-call";

type BridgeProviderReceipt = MediaProviderAttempt &
  Pick<BridgeAttemptRecord, "attempt" | "stage" | "upstreamStatus" | "endedBy">;

export interface BridgeProviderTimeMeter {
  /** Sum of the measured model attempt durations. */
  ms: number;
  sttMs?: number;
  /** Time until the wallet admitted the call, other replies' holds included. */
  creditWaitMs?: number;
  /** Measured model attempts; 0 means no model call was made. */
  attempts: number;
  /** Request time by the provider actually attempted, including fallbacks. */
  byProvider: Map<string, number>;
  providerReceipts: BridgeProviderReceipt[];
  /** Our own work on a video before the first model request. */
  videoPreparation?: BridgeVideoPreparation;
  /** Which path produced the text the chat model got (audio attachments). */
  textSource?: BridgeTextSource;
}

/** A type, not an interface: it is logged as part of the turn's evidence. */
export type BridgeVideoPreparation = {
  probeMs: number;
  /** Includes the wait for a free encoder. */
  encodeMs: number;
  encoderWaitMs: number;
  inputBytes: number;
  outputBytes: number;
  encodeSource?: string;
};

/**
 * Producer of a bridged attachment's text: the dedicated speech-to-text
 * route (same one voice input uses) or the LLM bridge. `sttFallback` says
 * why an audio attachment went to the LLM bridge after trying STT.
 */
export interface BridgeTextSource {
  path: "stt" | "llm-bridge";
  reason:
    | "words-selected"
    | "everything-selected"
    | "default"
    | "llm-bridge-failed"
    | NonNullable<BridgeTextSource["sttFallback"]>;
  provider?: string;
  model?: string;
  sttFallback?: "stt-failed" | "no-speech" | "stt-unavailable";
}

const meters = new AsyncLocalStorage<BridgeProviderTimeMeter>();

export function measureBridgeProviderTime<T>(
  meter: BridgeProviderTimeMeter,
  call: () => Promise<T>,
): Promise<T> {
  return meters.run(meter, call);
}

/** Record which path produced the bridged text (no-op outside a tracked call). */
export function recordBridgeTextSource(source: BridgeTextSource): void {
  const meter = meters.getStore();
  if (!meter) {
    return;
  }
  meter.textSource = source;
}

export function addBridgeCreditWait(durationMs: number): void {
  const meter = meters.getStore();
  if (meter) {
    meter.creditWaitMs = (meter.creditWaitMs ?? 0) + durationMs;
  }
}

export function recordBridgeVideoPreparation(
  preparation: BridgeVideoPreparation,
): void {
  const meter = meters.getStore();
  if (meter) {
    meter.videoPreparation = preparation;
  }
}

/**
 * Add the dedicated STT request time of a tracked bridge call: it is upstream
 * wait like a bridge model attempt (STT has no token receipt).
 */
export function addBridgeSttTime(provider: string, durationMs: number): void {
  const meter = meters.getStore();
  if (!meter) {
    return;
  }
  meter.ms += durationMs;
  meter.sttMs = (meter.sttMs ?? 0) + durationMs;
  meter.attempts += 1;
  meter.byProvider.set(
    provider,
    (meter.byProvider.get(provider) ?? 0) + durationMs,
  );
}

export function addBridgeProviderTime(
  attempts: readonly BridgeAttemptRecord[],
): void {
  const meter = meters.getStore();
  if (!meter) {
    return;
  }
  for (const {
    apiProvider,
    modelId,
    durationMs,
    upstreamRequestId,
    upstreamProvider,
    requestStartedAt,
    providerResponseDate,
    edgeRequestId,
    attempt,
    stage,
    upstreamStatus,
    endedBy,
    outputTokens,
    reasoningTokens,
  } of attempts) {
    meter.ms += durationMs;
    meter.attempts += 1;
    meter.byProvider.set(
      apiProvider,
      (meter.byProvider.get(apiProvider) ?? 0) + durationMs,
    );
    const requestId = upstreamRequestId?.match(/^[a-z0-9._:-]{1,160}$/i)?.[0];
    if (meter.providerReceipts.length < 8) {
      meter.providerReceipts.push({
        provider: apiProvider,
        model: modelId,
        elapsedMs: durationMs,
        ...(requestId && { requestId }),
        ...(upstreamProvider && { upstreamProvider }),
        ...(requestStartedAt && { requestStartedAt }),
        ...(providerResponseDate && { providerResponseDate }),
        ...(edgeRequestId && { edgeRequestId }),
        ...(outputTokens !== undefined && { outputTokens }),
        ...(reasoningTokens !== undefined && { reasoningTokens }),
        ...(upstreamStatus !== undefined && { upstreamStatus }),
        ...(endedBy && { endedBy }),
        attempt,
        stage,
      });
    }
  }
}
