/**
 * Payment Batch Approve Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PaymentBatchApproveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      PaymentBatchApproveRepository.reviewBatch(
        user.id,
        urlPathParams,
        data,
        logger,
        locale,
      ),
  },
});
