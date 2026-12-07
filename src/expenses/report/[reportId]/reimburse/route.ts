/**
 * Expense Report Reimburse Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ExpenseReportReimburseRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      ExpenseReportReimburseRepository.run(
        urlPathParams.reportId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
