/** Refusal Index - public questions Route Handler */

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { RefusalAnswersRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ user, logger, locale }) =>
      RefusalAnswersRepository.listFor(user, logger, locale),
  },
});
