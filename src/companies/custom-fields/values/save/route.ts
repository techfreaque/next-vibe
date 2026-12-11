import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { CustomFieldValuesRepository } from "../repository";
import definitions from "./definition";

export const { PUT, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PUT]: {
    email: undefined,
    handler: async ({ data, user, logger, locale }) =>
      CustomFieldValuesRepository.save(data, user.id, logger, locale),
  },
});
