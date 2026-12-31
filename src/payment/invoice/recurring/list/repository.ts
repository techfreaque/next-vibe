import "server-only";

import { count, eq, inArray, sql } from "drizzle-orm";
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
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole, type UserRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import {
  companyPaymentSettings,
  recurringInvoiceSchedules,
} from "@/payment/db";
import { SubscriptionPlanDB } from "@/subscription/enum";
import { scopedTranslation as subscriptionTranslation } from "@/subscription/i18n";

import { RecurringStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  ownScheduleStatus,
  recurringBillingRows,
} from "../shared/billing-rows";
import type { RecurringListRequest, RecurringListResponse } from "./definition";
import { recurringDashboard } from "./layout";

export class RecurringListRepository {
  static async open(
    data: RecurringListRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RecurringListResponse>> {
    const list = await this.listSchedules(user, data, logger, locale);
    if (!list.success || !list.data.selectedCompanyId) {
      return list;
    }
    const dashboard = await SenseDashboardRepository.open({
      shipped: recurringDashboard,
      title: scopedTranslation.scopedT(locale).t("recurring.listTitle"),
      actor: { user, locale },
      companyId: list.data.selectedCompanyId,
      canShare: list.data.canShare,
      sourceParams: data.search ? { recurringSearch: data.search } : undefined,
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...list.data, ...dashboard.data })
      : dashboard;
  }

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
      schedules: [],
    };
    const member = opened.data;
    if (!member) {
      return success({
        ...empty,
        selectedCompanyId: null,
        canManage: false,
        canShare: false,
        companyEnabled: false,
      });
    }
    const { companyId } = member;
    const own = recurringInvoiceSchedules;
    const now = new Date();
    try {
      const rows = recurringBillingRows({
        companyId,
        includeSubscriptions: user.roles.includes(UserRole.ADMIN),
        search: data.search,
        now,
      });
      const status =
        data.status === RecurringStatus.PAUSED
          ? inArray(rows.status, [
              RecurringStatus.PAUSED,
              RecurringStatus.ENDING,
            ])
          : data.status
            ? eq(rows.status, data.status)
            : sql`true`;
      const [counted] = await db
        .select({ total: count() })
        .from(rows)
        .where(status);
      const total = counted?.total ?? 0;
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
            where ${own.companyId} = ${companyId} and (${ownScheduleStatus}) = ${RecurringStatus.ACTIVE}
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
        canShare:
          member.role === CompanyMemberRole.OWNER ||
          member.role === CompanyMemberRole.ADMIN,
        companyEnabled: settings?.on ?? false,
        hasRunningSchedules: settings?.running ?? false,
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
