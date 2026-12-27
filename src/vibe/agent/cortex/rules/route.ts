import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexRulesRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user, locale, logger, t }) =>
      CortexRulesRepository.activeRules({
        userId: user.id,
        threadId: data.threadId,
        answerRecord: data.answerRecord,
        locale,
        logger,
        t,
      }),
  },
});
