import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { BillVatCorrectionRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.POST]: {
    email: undefined,
    handler: ({ urlPathParams, data, user, logger, locale }) =>
      BillVatCorrectionRepository.documentArrived(
        urlPathParams.billId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
