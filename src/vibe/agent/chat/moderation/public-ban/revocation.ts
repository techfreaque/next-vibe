import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { publishWsEvent } from "next-vibe/realtime/core/emitter";
import { z } from "zod";

// The hub subscribes to this channel. Clients can join only ws-* and user/*.
export const PUBLIC_BAN_REVOCATION_EVENT = "public-folder-ban-applied";
export const PUBLIC_BAN_REVOCATION_CHANNEL = "internal/chat/public-ban";
export const publicBanRevocationSchema = z.object({
  accountIds: z.array(z.uuid()),
});

export function revokePublicFolderSubscriptions(
  accountIds: string[],
  actor: JwtPrivatePayloadType,
  logger: EndpointLogger,
): void {
  const channel = PUBLIC_BAN_REVOCATION_CHANNEL;
  const event = PUBLIC_BAN_REVOCATION_EVENT;
  publishWsEvent(
    {
      channel,
      event,
      data: {
        channel,
        endpointPath: ["vibe", "agent", "chat", "moderation", "public-ban"],
        endpointMethod: Methods.POST,
        eventName: event,
        requestData: {},
        responseData: {},
        urlPathParams: {},
        payload: { accountIds },
      },
    },
    logger,
    actor,
  );
}
