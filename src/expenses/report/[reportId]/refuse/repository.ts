/**
 * Expense Report Refuse Repository
 * Thin entry point; the status rules live in shared/actions.ts.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { changeReportStatus } from "../../../shared/actions";
import type { ExpenseReportRefuseResponseOutput } from "./definition";

export class ExpenseReportRefuseRepository {
  static async run(
    reportId: string,
    reason: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseReportRefuseResponseOutput>> {
    return changeReportStatus(
      "refuse",
      reportId,
      reason,
      userId,
      logger,
      locale,
    );
  }
}
