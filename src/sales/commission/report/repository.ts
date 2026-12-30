/**
 * Sales commission report. Reads issued invoices and credit notes (open or
 * paid, never drafts or voided), attributes each to a salesperson (CRM
 * opportunity owner first, then the creator of the sales order it was
 * invoiced from; a credit note follows its original invoice) and applies
 * the salesperson's commission plan. Accountants and above see everyone;
 * other members only their own commission.
 */

import "server-only";

import { and, eq, inArray, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";
import { nextAccountingDay } from "@/chart-of-accounts/shared/journal-validation";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import { salesCommissionPlans } from "../db";
import { AttributionSource, type AttributionSourceType } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  type CommissionDocument,
  type CommissionPlanInput,
  computeCommissions,
} from "../shared/model";
import type {
  CommissionDashboardResponse,
  CommissionReportRequest,
  CommissionReportResponse,
} from "./definition";
import { commissionDashboard } from "./layout";

const SEES_ALL = new Set<string>([
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
]);

export class CommissionReportRepository {
  static async openDashboard(
    data: CommissionReportRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CommissionDashboardResponse>> {
    const period = data.period ? sensePeriodRange(data.period) : undefined;
    const report = await this.calculate(
      period
        ? { ...data, from: period.from, to: new Date(period.to.getTime() - 1) }
        : data,
      user.id,
      logger,
      locale,
    );
    if (!report.success) {
      return report;
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: commissionDashboard,
      title: scopedTranslation.scopedT(locale).t("report.title"),
      companyId: data.companyId,
      canShare: !report.data.ownOnly,
      defaultRange: {
        from: new Date(report.data.fromResponse),
        to: nextAccountingDay(new Date(report.data.toResponse)),
      },
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async calculate(
    data: CommissionReportRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    today: Date = new Date(),
  ): Promise<ResponseType<CommissionReportResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.MEMBER,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }
    const ownOnly = !SEES_ALL.has(auth.data.role);

    const from =
      formatAccountingDateInput(data.from) ??
      `${today.toISOString().slice(0, 7)}-01`;
    const to =
      formatAccountingDateInput(data.to) ?? today.toISOString().slice(0, 10);
    if (to < from) {
      return fail({
        message: t("errors.invalidRange"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      const loaded = await db.transaction(
        async (tx) => {
          const [company] = await tx
            .select({ name: companies.name })
            .from(companies)
            .where(eq(companies.id, data.companyId))
            .limit(1);
          if (!company) {
            return null;
          }

          // Static SQL with qualified names: drizzle drops the table prefix
          // of columns in single-table selects, which makes correlated
          // subqueries ambiguous.
          const invoiceRef = `"payment_invoices"`;
          const saleInvoiceId = `coalesce((${invoiceRef}."metadata"->>'originalInvoiceId')::uuid, ${invoiceRef}."id")`;
          const orderEstimates = `(
            select so."estimate_id" from "sales_order_invoices" soi
            join "sales_orders" so on so."id" = soi."order_id"
            where soi."invoice_id" = ${saleInvoiceId}
              and so."company_id" = ${invoiceRef}."company_id"
              and so."estimate_id" is not null
          )`;
          const opportunityOwner = sql<string | null>`${sql.raw(`(
            select o."owner_user_id" from "crm_opportunities" o
            where o."company_id" = ${invoiceRef}."company_id"
              and o."owner_user_id" is not null
              and (
                o."estimate_id" in (
                  select e."id" from "payment_estimates" e
                  where e."invoice_id" = ${saleInvoiceId}
                    and e."company_id" = ${invoiceRef}."company_id"
                )
                or o."estimate_id" in ${orderEstimates}
              )
            order by o."won_at" desc nulls last, o."created_at"
            limit 1
          )`)}`;
          const orderCreator = sql<string | null>`${sql.raw(`(
            select so."created_by_user_id" from "sales_order_invoices" soi
            join "sales_orders" so on so."id" = soi."order_id"
            where soi."invoice_id" = ${saleInvoiceId}
              and so."company_id" = ${invoiceRef}."company_id"
            order by soi."created_at"
            limit 1
          )`)}`;
          const netCents = sql<string>`${sql.raw(`coalesce(
            (select sum(round((l."line_total" - l."tax_amount") * 100))
               from "payment_invoice_lines" l
              where l."invoice_id" = ${invoiceRef}."id"),
            round(${invoiceRef}."amount" * 100)
          )::bigint`)}`;
          const paidDate = sql<
            string | null
          >`${sql.raw(`to_char(${invoiceRef}."paid_at", 'YYYY-MM-DD')`)}`;
          const isCreditNote = sql<boolean>`${sql.raw(`(${invoiceRef}."metadata"->>'originalInvoiceId') is not null`)}`;

          const rows = await tx
            .select({
              invoiceId: paymentInvoices.id,
              invoiceNumber: paymentInvoices.invoiceNumber,
              invoiceDate: paymentInvoices.invoiceDate,
              status: paymentInvoices.status,
              paidDate,
              currency: paymentInvoices.currency,
              isCreditNote,
              netCents,
              opportunityOwner,
              orderCreator,
            })
            .from(paymentInvoices)
            .where(
              and(
                eq(paymentInvoices.companyId, data.companyId),
                inArray(paymentInvoices.status, [
                  InvoiceStatus.OPEN,
                  InvoiceStatus.PAID,
                ]),
                or(
                  sql`${paymentInvoices.invoiceDate} between ${from}::date and ${to}::date`,
                  sql`${paymentInvoices.paidAt}::date between ${from}::date and ${to}::date`,
                ),
              ),
            );

          const plans = await tx
            .select({
              salespersonUserId: salesCommissionPlans.salespersonUserId,
              ratePercent: salesCommissionPlans.ratePercent,
              basis: salesCommissionPlans.basis,
            })
            .from(salesCommissionPlans)
            .where(eq(salesCommissionPlans.companyId, data.companyId));

          const personIds = [
            ...new Set(
              rows
                .map((row) => row.opportunityOwner ?? row.orderCreator)
                .filter((id): id is string => id !== null),
            ),
          ];
          const people = personIds.length
            ? await tx
                .select({ id: users.id, name: users.privateName })
                .from(users)
                .where(inArray(users.id, personIds))
            : [];
          return { company, rows, plans, people };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
      if (!loaded) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const names = new Map(loaded.people.map((p) => [p.id, p.name]));
      const planMap = new Map<string, CommissionPlanInput>();
      let defaultPlan: CommissionPlanInput | null = null;
      for (const plan of loaded.plans) {
        const input = {
          ratePercent: Number(plan.ratePercent),
          basis: plan.basis,
        };
        if (plan.salespersonUserId) {
          planMap.set(plan.salespersonUserId, input);
        } else {
          defaultPlan = input;
        }
      }

      const documents: CommissionDocument[] = loaded.rows.map((row) => {
        const salespersonUserId = row.opportunityOwner ?? row.orderCreator;
        const source: AttributionSourceType = row.opportunityOwner
          ? AttributionSource.OPPORTUNITY
          : row.orderCreator
            ? AttributionSource.SALES_ORDER
            : AttributionSource.NONE;
        return {
          invoiceId: row.invoiceId,
          invoiceNumber: row.invoiceNumber,
          invoiceDate: row.invoiceDate,
          // Only a fully paid invoice earns on the paid basis.
          paidDate: row.status === InvoiceStatus.PAID ? row.paidDate : null,
          currency: row.currency,
          netCents: Number(row.netCents),
          isCreditNote: row.isCreditNote,
          salespersonUserId,
          salespersonName: salespersonUserId
            ? (names.get(salespersonUserId) ?? null)
            : null,
          source,
        };
      });

      const visible = ownOnly
        ? documents.filter((doc) => doc.salespersonUserId === userId)
        : documents;
      const result = computeCommissions(
        visible,
        planMap,
        defaultPlan,
        from,
        to,
      );
      return success({
        reportCompanyName: loaded.company.name,
        fromResponse: from,
        toResponse: to,
        ownOnly,
        ...result,
      });
    } catch (error) {
      logger.error("Commission report failed", parseError(error), {
        companyId: data.companyId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
