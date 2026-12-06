import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { TaxRecordsRepository } from "../repository";
import definition from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.POST]: {
    handler: ({ data, user, logger, locale }) =>
      TaxRecordsRepository.chooseMethod(data, user.id, logger, locale),
  },
});
