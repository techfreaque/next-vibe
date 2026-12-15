import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { OutreachDispatchRepository } from "../repository";
import definitions from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, user, locale, toolExecutionContext, logger, t }) =>
      await OutreachDispatchRepository.send(
        "followup",
        data,
        user.id,
        locale,
        toolExecutionContext.abortSignal,
        logger,
        t,
      ),
  },
});
