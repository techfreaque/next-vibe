/**
 * Partner Archive Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PartnerArchiveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      PartnerArchiveRepository.archivePartner(
        user.id,
        urlPathParams.partnerId,
        data,
        logger,
        locale,
      ),
  },
});
