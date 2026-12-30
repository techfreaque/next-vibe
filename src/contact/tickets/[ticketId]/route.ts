import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { SupportTicketRepository } from "../repository";
import definitions from "./definition";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, urlPathParams, user, platform, logger, t }) =>
      data.attachmentId
        ? SupportTicketRepository.downloadAttachment(
            data,
            urlPathParams,
            user,
            platform,
            logger,
            t,
          )
        : SupportTicketRepository.getOwn(data, urlPathParams, user, logger, t),
  },
});
