/**
 * Payment Batch Export Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PaymentBatchExportRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      PaymentBatchExportRepository.exportBatch(
        user.id,
        urlPathParams,
        data,
        logger,
        locale,
      ),
  },
});
