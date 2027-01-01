import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { DatevRepository } from "../repository";
import definitions from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    dbPool: "long-running",
    handler: ({ data, user, logger, locale }) =>
      DatevRepository.exportPeriod(data, user.id, logger, locale),
  },
});
