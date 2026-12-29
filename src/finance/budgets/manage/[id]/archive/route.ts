import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { BudgetsManageRepository } from "../../repository";
import definition from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.POST]: {
    handler: ({ urlPathParams, data, user, logger, locale }) =>
      BudgetsManageRepository.setStatus(
        "ARCHIVED",
        urlPathParams.id,
        data.companyId,
        user.id,
        logger,
        locale,
      ),
  },
});
