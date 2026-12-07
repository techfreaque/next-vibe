/**
 * Expense Report Update Repository
 * Title and currency change only while the report is DRAFT or REFUSED; an
 * edit on a refused report moves it back to DRAFT.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { expenseReports } from "../../../db";
import {
  requireEditable,
  summaryResult,
  withReportForWrite,
} from "../../../shared/actions";
import type {
  ExpenseReportUpdateRequestOutput,
  ExpenseReportUpdateResponseOutput,
} from "./definition";

export class ExpenseReportUpdateRepository {
  static async run(
    reportId: string,
    data: ExpenseReportUpdateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseReportUpdateResponseOutput>> {
    return withReportForWrite(
      reportId,
      userId,
      logger,
      locale,
      "update",
      async (tx, access) => {
        const editable = await requireEditable(tx, access, locale);
        if (!editable.success) {
          return editable;
        }
        await tx
          .update(expenseReports)
          .set({
            ...(data.title !== undefined ? { title: data.title } : {}),
            ...(data.currency !== undefined ? { currency: data.currency } : {}),
            updatedAt: new Date(),
          })
          .where(eq(expenseReports.id, access.report.id));
        return summaryResult(tx, access.report.id, locale);
      },
    );
  }
}
