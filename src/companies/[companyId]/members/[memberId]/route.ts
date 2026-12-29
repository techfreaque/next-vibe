import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { getCompanyMember } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, logger, user, locale }) =>
      getCompanyMember(
        urlPathParams.companyId,
        urlPathParams.memberId,
        user.id,
        logger,
        locale,
      ),
  },
});
