import "server-only";

import { IdempotentRequestRepository } from "next-vibe/core/route/idempotency/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { stopMessage } from "../repository/setup/early-stop";
import definitions from "./definition";

/** What a message is claimed under before anything of it is stored. */
export function messageClaim(message: {
  threadId: string | null | undefined;
  messageId: string | null | undefined;
}): { endpoint: string; key: string } {
  return {
    endpoint: `${definitions.POST.path.join("/")}/POST/message`,
    key: `${message.threadId}:${message.messageId}`,
  };
}

/**
 * The person has the text of a lost message back and does not want it any
 * more: it was changed, deleted or stopped. A copy can still be on the wire,
 * so its claim is taken here. Whichever comes second sees the other: the late
 * copy finds the claim and is neither stored nor answered.
 *
 * True if it had not arrived yet. If it had, its answer is only kept from
 * starting: one that runs is on the page, with its Stop button.
 */
export async function withdrawMessage(
  user: JwtPayloadType,
  message: { threadId: string; messageId: string },
  logger: EndpointLogger,
): Promise<boolean> {
  const claim = await IdempotentRequestRepository.claim({
    user,
    ...messageClaim(message),
    logger,
    runBoundMs: null,
    takeover: false,
    // The answer of a copy that is being handled is not of interest.
    signal: AbortSignal.abort(),
  });
  if (claim.kind === "claimed") {
    await IdempotentRequestRepository.settleWithoutAnswer(claim.id, logger);
    return true;
  }
  if (claim.kind === "unavailable") {
    logger.error("A message could not be taken back", { error: claim.error });
  }
  await stopMessage(user, message.messageId);
  return false;
}
