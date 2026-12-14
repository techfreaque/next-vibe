import "server-only";

import { Methods } from "../../core/definition/enums";
import { endpointsHandler } from "../../core/route/multi";
import { endpoints } from "./definition";
import { WsTicketRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.POST]: {
    handler: ({ user, logger, locale }) =>
      WsTicketRepository.issue(user, logger, locale),
  },
});
