import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import { z } from "zod";

const VIDEO_JOB_PENDING = "video-job-polling-paused";
const pendingJobEvidence = z.object({ providerJobId: z.string().min(1) });

/** Reaching the request's poll bound does not end an accepted provider job. */
export function withPendingVideoJob(
  error: ErrorResponseType,
  providerJobId: string | null | undefined,
): ErrorResponseType {
  return providerJobId
    ? withRouteFailureSource(error, "handler-result", VIDEO_JOB_PENDING, {
        providerJobId,
      })
    : error;
}

export function pendingVideoJobId(
  error: ErrorResponseType,
): string | undefined {
  const source = httpFailureSource(error);
  return source?.denialCode === VIDEO_JOB_PENDING
    ? pendingJobEvidence.safeParse(source.evidence).data?.providerJobId
    : undefined;
}
