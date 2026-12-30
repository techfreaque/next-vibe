/**
 * The text a reader has of a cut-off answer. The row is saved a few times per
 * second, the page gets every word: what lies between comes from the channel's
 * event history, so that the answer never steps back on an open page.
 */

import "server-only";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  buildUserWsChannel,
  buildWsChannel,
} from "next-vibe/realtime/core/channel";
import { getPubSubAdapter } from "next-vibe/realtime/server/pubsub/index";
import { z } from "zod";

import type { DefaultFolderId } from "../../../../core/execution-context";
import { messagesUseResourceChannel } from "../../../chat/threads/[threadId]/messages/constants";
import messagesDefinitions from "../../../chat/threads/[threadId]/messages/definition";

/** The row's time and the event's come from different clocks and moments. */
const EVENTS_BEFORE_SAVE_MS = 5_000;

const textEventSchema = z.object({
  eventName: z.string(),
  responseData: z.object({
    messages: z.array(
      z.object({ id: z.string(), content: z.string().nullish() }),
    ),
  }),
  payload: z.object({ offset: z.number().optional() }).nullish(),
});

export async function shownText(params: {
  threadId: string;
  rootFolderId: DefaultFolderId;
  user: JwtPayloadType;
  messageId: string;
  saved: string;
  savedAt: Date;
  logger: EndpointLogger;
}): Promise<string> {
  const { threadId, rootFolderId, user, messageId, saved, logger } = params;
  const endpoint = messagesDefinitions.GET;
  const channel = messagesUseResourceChannel(rootFolderId)
    ? buildWsChannel(endpoint, { threadId }, { rootFolderId }, logger)
    : buildUserWsChannel(
        endpoint,
        (user.isPublic ? user.leadId : user.id) ?? "",
        { threadId },
        { rootFolderId },
        logger,
      );
  const replay = await getPubSubAdapter()
    .prepareReplay(
      channel,
      (params.savedAt.getTime() - EVENTS_BEFORE_SAVE_MS) * 1000,
    )
    .catch(() => null);
  if (!replay?.complete) {
    return saved;
  }
  let text = saved;
  for (const { data } of replay.events) {
    const event = textEventSchema.safeParse(data);
    const part = event.data?.responseData.messages.find(
      ({ id }) => id === messageId,
    );
    if (typeof part?.content !== "string") {
      continue;
    }
    if (event.data?.eventName === "content-done") {
      // A repeated provider attempt replaced the text.
      text = part.content;
      continue;
    }
    const offset = event.data?.payload?.offset;
    if (event.data?.eventName !== "content-delta" || offset === undefined) {
      continue;
    }
    if (offset > text.length) {
      break;
    }
    if (offset + part.content.length > text.length) {
      text = text.slice(0, offset) + part.content;
    }
  }
  return text;
}
