import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { ApiUnlockRepository } from "../../repository";
import apiUnlockReviewFilesEndpoints from "./definition";

export const { GET, tools } = endpointsHandler({
  endpoint: apiUnlockReviewFilesEndpoints,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user, logger, t, platform }) =>
      ApiUnlockRepository.getPersonReviewFiles(
        data.verificationId,
        user,
        platform,
        logger,
        t,
      ),
  },
});
