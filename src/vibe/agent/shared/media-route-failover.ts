/**
 * Polled media jobs (image, video) that fail on the provider's side.
 *
 * A job the vendor accepted and later failed ("Request failed, try new API
 * call", "provider_error") says nothing about the same model on another
 * vendor. When the model has another usable route on this instance, the
 * adapter hands the failure back instead of resubmitting to the same queue
 * (prod 2026-12-15: two ModelsLab z-image-base jobs hung ~20 min each before
 * failing, one generate_image call took 40 min). The repository then runs the
 * model on its next route. Only without another route does the adapter
 * resubmit to the same provider.
 */

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";

/** One provider-side job failure, kept as failover evidence. */
export type ProviderJobFailure = {
  provider: string;
  stage: "reference-upload" | "submit" | "poll";
  httpStatus: number;
  status: string | null;
  code: string | null;
  message: string | null;
  jobId: string | null;
  pollAttempt: number | null;
  elapsedMs: number;
};

const retryableElsewhere = new WeakMap<
  ErrorResponseType,
  readonly ProviderJobFailure[]
>();

/**
 * Mark an adapter failure as a provider-side job failure another route of
 * the same model may serve. Returns the same error object.
 */
export function markRetryableElsewhere(
  error: ErrorResponseType,
  attempts: readonly ProviderJobFailure[],
): ErrorResponseType {
  retryableElsewhere.set(error, attempts);
  return error;
}

/** The provider-side job failures behind a marked failure, else undefined. */
export function providerJobFailures(
  error: ErrorResponseType,
): readonly ProviderJobFailure[] | undefined {
  return retryableElsewhere.get(error);
}

/**
 * A polled job passed the provider's slow point and polling continues: the
 * user sees which vendor is slow while the tool keeps waiting.
 */
export type SlowProviderJob = {
  vendor: string;
  elapsedMs: number;
  jobId: string | null;
};
