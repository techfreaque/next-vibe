import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { RefundNoticeRecordRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: ({ urlPathParams, user, logger, t }) =>
      RefundNoticeRecordRepository.get(urlPathParams.id, user.roles, logger, t),
  },
});
