import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { XRepository } from "../repository";
import definitions from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({
      data,
      user,
      logger,
      locale,
      platform,
      toolExecutionContext,
    }) =>
      XRepository.post(data, user, logger, locale, {
        platform,
        toolExecutionContext,
      }),
  },
});
