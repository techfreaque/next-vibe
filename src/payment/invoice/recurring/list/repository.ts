import "server-only";

import { and, asc, eq, ilike, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyAuthRepository } from "@/companies/repository";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import {
  companyPaymentSettings,
  recurringInvoiceSchedules,
} from "@/payment/db";

import { RecurringStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { recurringStatus } from "../shared/schedule";
import { recurringTotalCents } from "../shared/schedule-math";
import type { RecurringListRequest, RecurringListResponse } from "./definition";

export class RecurringListRepository {
  static async listSchedules(
    userId: string,
    data: RecurringListRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RecurringListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const opened = await CompanyAuthRepository.openCompany(
      userId,
      data.companyId,
      logger,
      locale,
    );
    if (!opened.success) {
      return opened;
    }
    const member = opened.data;
    if (!member) {
      return success({
        selectedCompanyId: null,
        canManage: false,
        companyEnabled: false,
        schedules: [],
      });
    }
    const { companyId } = member;
    const pattern = data.search
      ? `%${data.search.replace(/[\\%_]/g, String.raw`\$&`)}%`
      : undefined;
    try {
      const [[settings], rows] = await Promise.all([
        db
          .select({ on: companyPaymentSettings.recurringInvoicesEnabled })
          .from(companyPaymentSettings)
          .where(eq(companyPaymentSettings.companyId, companyId))
          .limit(1),
        db
          .select()
          .from(recurringInvoiceSchedules)
          .where(
            and(
              eq(recurringInvoiceSchedules.companyId, companyId),
              pattern
                ? or(
                    ilike(recurringInvoiceSchedules.title, pattern),
                    ilike(recurringInvoiceSchedules.customerName, pattern),
                  )
                : undefined,
            ),
          )
          .orderBy(asc(recurringInvoiceSchedules.nextRunDate)),
      ]);
      const schedules = rows.map((row) => {
        const status = recurringStatus(row);
        return {
          id: row.id,
          customerName: row.customerName,
          title: row.title,
          frequency: row.frequency,
          nextRunDate:
            status === RecurringStatus.ACTIVE ? row.nextRunDate : null,
          currency: row.currency,
          total: recurringTotalCents(row.lineTemplates) / 100,
          status,
        };
      });
      return success({
        selectedCompanyId: companyId,
        canManage: canManageCompanyDocuments(member.role),
        companyEnabled: settings?.on ?? false,
        schedules: data.status
          ? schedules.filter(({ status }) => status === data.status)
          : schedules,
      });
    } catch (error) {
      logger.error("Failed to list recurring invoices", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
