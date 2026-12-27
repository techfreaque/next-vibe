import "server-only";

import { Methods } from "../../core/definition/enums";
import { endpointsHandler } from "../../core/route/multi";
import { endpoints } from "./definition";
import { WsTicketRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.POST]: {
    handler: ({ data, user, logger, locale, platform, request }) =>
      WsTicketRepository.issue(data, user, logger, locale, {
        platform,
        request,
      }),
  },
});
