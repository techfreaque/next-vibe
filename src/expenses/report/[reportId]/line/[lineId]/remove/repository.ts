/**
 * Expense Line Remove Repository
 * Deletes one line of a DRAFT or REFUSED report and recomputes the totals.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { expenseLines } from "../../../../../db";
import { expensesFail } from "../../../../../shared/access";
import {
  requireEditable,
  summaryResult,
  withReportForWrite,
} from "../../../../../shared/actions";
import { refreshReportTotals } from "../../../../../shared/report";
import type { ExpenseLineRemoveResponseOutput } from "./definition";

export class ExpenseLineRemoveRepository {
  static async run(
    reportId: string,
    lineId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseLineRemoveResponseOutput>> {
    return withReportForWrite(
      reportId,
      userId,
      logger,
      locale,
      "remove a line from",
      async (tx, access) => {
        const editable = await requireEditable(tx, access, locale);
        if (!editable.success) {
          return editable;
        }
        const removed = await tx
          .delete(expenseLines)
          .where(
            and(
              eq(expenseLines.id, lineId),
              eq(expenseLines.reportId, access.report.id),
            ),
          )
          .returning({ id: expenseLines.id });
        if (removed.length === 0) {
          return expensesFail(
            locale,
            "errors.lineNotFound",
            ErrorResponseTypes.NOT_FOUND,
          );
        }
        await refreshReportTotals(tx, access.report.id);
        return summaryResult(tx, access.report.id, locale);
      },
    );
  }
}
