/**
 * Why a call on a connected instance failed, as both sides log it.
 *
 * The answering side adds its own fixed codes to the failed result. The calling
 * side keeps them on its error row, next to a digest of the peer's sentence:
 * the sentence itself can carry user values. A peer that sends no codes (an
 * older version) is recorded as such.
 */

import "server-only";

import { z } from "zod";

import { messageDigest } from "../../agent/ai-stream/repository/tools/tool-failure-log";
import type { ErrorResponseType } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "../../logger/security-event";

const REMOTE_PEER_FAILURE = "remote-dispatch-peer-failure";

/** The peer controls this text: only the shape of our own codes is accepted. */
const codeSchema = z
  .string()
  .regex(/^[a-z][a-z0-9-]{0,79}$/)
  .optional()
  .catch(undefined);

const wireFailureSchema = z.object({
  message: z.string().optional().catch(undefined),
  errorKey: z
    .string()
    .regex(/^errorTypes\.[a-z_]{1,60}$/)
    .optional()
    .catch(undefined),
  failureStage: codeSchema,
  denialCode: codeSchema,
});

/** The codes the answering side adds to its failed result. */
export function peerFailureCodes(
  error: ErrorResponseType,
): Record<string, string> {
  const source = httpFailureSource(error);
  return {
    ...(source && { failureStage: source.stage }),
    ...(source?.denialCode && { denialCode: source.denialCode }),
  };
}

/** Marks a failure the peer reported, with what its answer says about it. */
export function withPeerFailure(
  error: ErrorResponseType,
  output: WidgetData | null | undefined,
  call: { toolName?: string; transport?: string },
): ErrorResponseType {
  const wire = wireFailureSchema.safeParse(output).data;
  // "<instance>__<tool>" and "<tool>" name the same tool.
  const tool = call.toolName?.split("__").at(-1);
  return withRouteFailureSource(error, "handler-result", REMOTE_PEER_FAILURE, {
    ...(call.transport && { transport: call.transport }),
    peerErrorKey: wire?.errorKey ?? null,
    peerStage: wire?.failureStage ?? "not-sent",
    peerDenialCode: wire?.denialCode ?? null,
    peerMessageDigest:
      wire?.message === undefined ? null : messageDigest(wire.message),
    // A tool only the peer has is "[unrecognized]" in the row.
    ...(tool && { peerToolDigest: messageDigest(tool) }),
  });
}
