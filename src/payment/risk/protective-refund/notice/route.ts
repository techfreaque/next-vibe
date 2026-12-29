import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { RefundNoticeRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, logger, t }) =>
      RefundNoticeRepository.list(data, logger, t),
  },
  [Methods.POST]: {
    handler: ({ data, logger, t }) =>
      RefundNoticeRepository.settle(data, logger, t),
  },
});
