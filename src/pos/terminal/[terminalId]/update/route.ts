import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PosTerminalUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    handler: ({ data, urlPathParams, logger, user, locale }) =>
      PosTerminalUpdateRepository.update(
        urlPathParams.terminalId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
