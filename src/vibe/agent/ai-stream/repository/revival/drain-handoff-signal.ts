import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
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
