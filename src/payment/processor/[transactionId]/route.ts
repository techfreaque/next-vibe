import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { PaymentProcessorRepository } from "../repository";
import definitions from "./definition";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, urlPathParams, logger, t }) =>
      PaymentProcessorRepository.getTransaction(
        urlPathParams.transactionId,
        data.customerId,
        logger,
        t,
      ),
  },
});
