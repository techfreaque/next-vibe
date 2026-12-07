/**
 * Expense Report Approve Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ExpenseReportApproveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      ExpenseReportApproveRepository.run(
        urlPathParams.reportId,
        user.id,
        logger,
        locale,
      ),
  },
});
