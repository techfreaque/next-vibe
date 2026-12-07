/**
 * Expense Report Cancel Repository
 * Thin entry point; the status rules live in shared/actions.ts.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { changeReportStatus } from "../../../shared/actions";
import type { ExpenseReportCancelResponseOutput } from "./definition";

export class ExpenseReportCancelRepository {
  static async run(
    reportId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseReportCancelResponseOutput>> {
    return changeReportStatus(
      "cancel",
      reportId,
      undefined,
      userId,
      logger,
      locale,
    );
  }
}
