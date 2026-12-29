import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { allowProcessExit } from "next-vibe/core/utils/allow-process-exit";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { publishWsEvent } from "next-vibe/realtime/core/emitter";
import { z } from "zod";

// Every node's hub subscribes to this channel. Clients can join only ws-* and
// user/*, and the event only names a checkpoint: the claim decides who runs it.
export const DRAIN_HANDOFF_EVENT = "drain-handoff-parked";
export const DRAIN_HANDOFF_CHANNEL = "internal/ai-stream/drain-handoff";
export const drainHandoffSignalSchema = z.object({ taskId: z.string().min(1) });

/**
 * Tell the serving node that a chat turn is parked for it. Its cron runner may
 * be off (one task runner per HA pair), and the draining node claims nothing:
 * without this the turn waited for the drained node's replacement to boot and
 * pulse (prod 2026-12-22..26: 60 turns, 134 s median, 556 s at worst, while
 * the person saw a reply that had stopped after a tool call). The stored cron
 * task stays the fallback when no node hears this.
 */
export function announceDrainHandoff(
  taskId: string,
  actor: JwtPayloadType,
  logger: EndpointLogger,
): void {
  const channel = DRAIN_HANDOFF_CHANNEL;
  const event = DRAIN_HANDOFF_EVENT;
  publishWsEvent(
    {
      channel,
      event,
      data: {
        channel,
        endpointPath: ["vibe", "execute-tool", "revival"],
        endpointMethod: Methods.POST,
        eventName: event,
        requestData: {},
        responseData: {},
        urlPathParams: {},
        payload: { taskId },
      },
    },
    logger,
    actor,
  );
}

/** How long a parked turn waits for another node. */
export const TAKE_BACK_AFTER_MS = 30_000;

/**
 * A parked turn never waits without end: if no node claimed it by then, the
 * node that parked it goes on itself, draining or not. A turn that was claimed
 * meanwhile is left alone. The release waits for the run as for any other.
 */
export function takeBackDrainHandoff(
  taskId: string,
  logger: EndpointLogger,
  afterMs: number = TAKE_BACK_AFTER_MS,
): void {
  const timer = setTimeout(() => {
    void import("next-vibe/execute-tool/revival/repository")
      .then(({ RevivalRepository }) =>
        RevivalRepository.resumeAnnouncedDrainHandoff(taskId, logger, true),
      )
      .catch((error: Error) => {
        logger.error("Parked chat turn could not be taken back", {
          taskId,
          error: parseError(error).message,
        });
      });
  }, afterMs);
  allowProcessExit(timer);
}
