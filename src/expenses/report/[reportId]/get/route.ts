/**
 * Expense Report Get Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ExpenseReportGetRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      ExpenseReportGetRepository.getReport(
        urlPathParams.reportId,
        user.id,
        logger,
        locale,
      ),
  },
});
