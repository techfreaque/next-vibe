import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { XRepository } from "../../repository";
import definitions from "./definition";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    email: undefined,
    handler: async ({ urlPathParams, data, logger, t }) =>
      XRepository.markDone(urlPathParams.replyId, data.done, logger, t),
  },
});
