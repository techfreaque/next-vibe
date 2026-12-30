import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { XRepository } from "../../repository";
import definitions from "./definition";

export const { DELETE, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.DELETE]: {
    email: undefined,
    handler: async ({ urlPathParams, logger, t }) =>
      XRepository.remove(urlPathParams.postId, logger, t),
  },
});
