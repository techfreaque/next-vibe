/** Refusal Index - answers to one question Route Handler (public) */

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { RefusalAnswersRepository } from "../repository";
import definitions from "./definition";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ urlPathParams, user, logger, locale }) =>
      RefusalAnswersRepository.questionFor(
        urlPathParams.slug,
        user,
        logger,
        locale,
      ),
  },
});
