/**
 * Payment Terms Archive Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PaymentTermsArchiveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      PaymentTermsArchiveRepository.archiveTerm(
        user.id,
        urlPathParams.termId,
        logger,
        locale,
      ),
  },
});
