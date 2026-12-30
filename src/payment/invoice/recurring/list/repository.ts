import "server-only";

import { and, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { unionAll } from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { UserRole, type UserRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import {
  companyPaymentSettings,
  recurringInvoiceSchedules,
} from "@/payment/db";
import type { PaymentProviderValue } from "@/payment/enum";
import { subscriptionBillingRows } from "@/subscription/admin/list/billing";
import {
  SubscriptionPlanDB,
  type SubscriptionPlanValue,
} from "@/subscription/enum";
import { scopedTranslation as subscriptionTranslation } from "@/subscription/i18n";

import {
  type RecurringFrequency,
  type RecurringListStatusValue,
  RecurringStatus,
} from "../enum";
import { scopedTranslation } from "../i18n";
import type { RecurringListRequest, RecurringListResponse } from "./definition";

type RowSource = "own" | typeof PaymentProviderValue;

export class RecurringListRepository {
  static async listSchedules(
    user: { id: string; roles: readonly UserRoleValue[] },
    data: RecurringListRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RecurringListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const opened = await CompanyAuthRepository.openCompany(
      user.id,
      data.companyId,
      logger,
      locale,
    );
    if (!opened.success) {
      return opened;
    }
    const pageSize = data.pageSize ?? 20;
    const empty = {
      currentPage: 1,
      pageSizeApplied: pageSize,
      total: 0,
      hasRunningSchedules: false,
      summary: { running: 0, dueSoon: 0, overdue: 0, monthly: [] },
      schedules: [],
    };
    const member = opened.data;
    if (!member) {
      return success({
        ...empty,
        selectedCompanyId: null,
        canManage: false,
        companyEnabled: false,
      });
    }
    const { companyId } = member;
    const own = recurringInvoiceSchedules;
    const pattern = data.search
      ? `%${data.search.replace(/[\\%_]/g, String.raw`\$&`)}%`
      : undefined;
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    try {
      const ownStatus = sql<RecurringListStatusValue>`case
        when ${own.endDate} < ${own.nextRunDate} then ${RecurringStatus.ENDED}
        when ${own.isEnabled} then ${RecurringStatus.ACTIVE}
        else ${RecurringStatus.PAUSED} end`;
      const ownRows = db
        .select({
          id: own.id,
          customerName: sql<string>`${own.customerName}`.as("customerName"),
          planId: sql<typeof SubscriptionPlanValue | null>`null::text`.as(
            "planId",
          ),
          ownTitle: sql<string | null>`${own.title}`.as("ownTitle"),
          frequency: sql<RecurringFrequency>`${own.frequency}`.as("frequency"),
          nextRunDate: sql<
            string | null
          >`case when (${ownStatus}) = ${RecurringStatus.ACTIVE}
          then ${own.nextRunDate}::text end`.as("nextRunDate"),
          endDate: sql<string | null>`${own.endDate}::text`.as("endDate"),
          currency: sql<string | null>`${own.currency}`.as("currency"),
          total: sql<number | null>`(
          select coalesce(sum(net + floor(net * rate + 0.5)), 0) / 100
          from (
            select floor((line->>'quantity')::numeric * (line->>'unitPrice')::numeric * 100 + 0.5) as net,
              (line->>'taxRate')::numeric as rate
            from jsonb_array_elements(${own.lineTemplates}) as line
          ) line_totals
        )`
            .mapWith(Number)
            .as("total"),
          status: ownStatus.as("status"),
          source: sql<RowSource>`'own'::text`.as("source"),
          userId: sql<string | null>`null::uuid`.as("userId"),
          invoiceId: sql<string | null>`${own.lastInvoiceId}`.as("invoiceId"),
        })
        .from(own)
        .where(
          and(
            eq(own.companyId, companyId),
            pattern
              ? or(ilike(own.title, pattern), ilike(own.customerName, pattern))
              : undefined,
          ),
        );

      const rows = (
        user.roles.includes(UserRole.ADMIN)
          ? unionAll(
              ownRows,
              subscriptionBillingRows(db, companyId, now, {
                search: data.search,
                amountBasis: "buyer",
              }),
            )
          : ownRows
      ).as("recurring_billing");
      const status =
        data.status === RecurringStatus.PAUSED
          ? inArray(rows.status, [
              RecurringStatus.PAUSED,
              RecurringStatus.ENDING,
            ])
          : data.status
            ? eq(rows.status, data.status)
            : sql`true`;
      const running = sql`${rows.status} = ${RecurringStatus.ACTIVE}`;
      const dueSoon = sql`${running} and ${rows.nextRunDate}::date between
        ${today}::date and ${today}::date + 7`;
      const monthly = sql`${rows.total} / case ${rows.frequency}
        when 'YEARLY' then 12 when 'QUARTERLY' then 3 else 1 end`;
      const byCurrency = await db
        .select({
          currency: rows.currency,
          total: sql<number>`count(*) filter (where ${status})`.mapWith(Number),
          running: sql<number>`count(*) filter (where ${running})`.mapWith(
            Number,
          ),
          dueSoon: sql<number>`count(*) filter (where ${dueSoon})`.mapWith(
            Number,
          ),
          overdue:
            sql<number>`count(*) filter (where ${rows.status} = ${RecurringStatus.OVERDUE})`.mapWith(
              Number,
            ),
          monthly: sql<
            number | null
          >`round(sum(${monthly}) filter (where ${running}), 2)`.mapWith(
            Number,
          ),
        })
        .from(rows)
        .groupBy(rows.currency)
        .orderBy(rows.currency);
      const total = byCurrency.reduce((sum, group) => sum + group.total, 0);
      const currentPage = Math.min(
        data.page ?? 1,
        Math.max(1, Math.ceil(total / pageSize)),
      );
      const [[settings], pageRows] = await Promise.all([
        db
          .select({
            on: companyPaymentSettings.recurringInvoicesEnabled,
            running: sql<boolean>`exists (
            select 1 from ${own}
            where ${own.companyId} = ${companyId} and (${ownStatus}) = ${RecurringStatus.ACTIVE}
          )`,
          })
          .from(companies)
          .leftJoin(
            companyPaymentSettings,
            eq(companyPaymentSettings.companyId, companies.id),
          )
          .where(eq(companies.id, companyId))
          .limit(1),
        db
          .select()
          .from(rows)
          .where(status)
          .orderBy(
            sql`case ${rows.status}
            when ${RecurringStatus.OVERDUE} then 0
            when ${RecurringStatus.ACTIVE} then 1
            when ${RecurringStatus.ENDING} then 2
            when ${RecurringStatus.PAUSED} then 3 else 4 end`,
            sql`coalesce(${rows.nextRunDate}, ${rows.endDate}) asc nulls last`,
            rows.id,
          )
          .limit(pageSize)
          .offset((currentPage - 1) * pageSize),
      ]);
      const { t: tSubscription } = subscriptionTranslation.scopedT(locale);
      return success({
        selectedCompanyId: companyId,
        canManage: canManageCompanyDocuments(member.role),
        companyEnabled: settings?.on ?? false,
        hasRunningSchedules: settings?.running ?? false,
        summary: {
          running: byCurrency.reduce((sum, group) => sum + group.running, 0),
          dueSoon: byCurrency.reduce((sum, group) => sum + group.dueSoon, 0),
          overdue: byCurrency.reduce((sum, group) => sum + group.overdue, 0),
          monthly: byCurrency.flatMap(({ currency, monthly: amount }) =>
            currency !== null && amount !== null ? [{ currency, amount }] : [],
          ),
        },
        total,
        currentPage,
        pageSizeApplied: pageSize,
        schedules: pageRows.map(({ ownTitle, ...row }) => {
          const planId =
            SubscriptionPlanDB.find((plan) => plan === row.planId) ?? null;
          return {
            ...row,
            planId,
            ownScheduleId: row.source === "own" ? row.id : null,
            title: planId ? tSubscription(planId) : (ownTitle ?? ""),
          };
        }),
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
