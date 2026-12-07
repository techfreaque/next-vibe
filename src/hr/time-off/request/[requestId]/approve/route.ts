/**
 * Time Off Request Approve Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { TimeOffRequestApproveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      TimeOffRequestApproveRepository.approveRequest(
        urlPathParams.requestId,
        data.decisionNote,
        user.id,
        logger,
        locale,
      ),
  },
});
