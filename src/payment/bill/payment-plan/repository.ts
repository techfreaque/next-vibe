import "server-only";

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
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";

import type { PaymentPlanRequest, PaymentPlanResponse } from "./definition";
import { PlanStatus, type PlanStatusValue } from "./enum";
import { paymentPlanFigures } from "./figures";
import { scopedTranslation } from "./i18n";
import { paymentPlanDashboard } from "./layout";
import { planBlockers } from "./shared/blockers";
import {
  centsToAmount,
  loadCompanyCurrency,
  loadPaymentPlan,
  planRowOut,
  todayIso,
} from "./shared/load-plan";

/** Default horizon: four weeks ahead. */
function defaultUntil(today: string): string {
  const date = new Date(`${today}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 28);
  return date.toISOString().slice(0, 10);
}

export class PaymentPlanRepository {
  /** The plan under its numbers, or as their source the numbers of one read. */
  static async open(
    data: PaymentPlanRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentPlanResponse>> {
    const plan = await this.plan(data, user.id, logger, locale);
    if (!plan.success) {
      return plan;
    }
    if (data.figures?.length) {
      return success({
        ...plan.data,
        // Only this screen names the day: there a link to it leads nowhere.
        ...paymentPlanFigures(plan.data, locale, data.until === undefined),
      });
    }
    const dashboard = await SenseDashboardRepository.open({
      shipped: paymentPlanDashboard,
      title: scopedTranslation.scopedT(locale).t("plan.title"),
      actor: { user, locale },
      companyId: data.companyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        data.companyId,
        logger,
        locale,
      ),
      period: data.period,
      editing: data.editing,
      sourceParams: {
        until: plan.data.untilOut,
        ...(data.status === undefined ? {} : { status: data.status }),
        ...(data.blocked === undefined ? {} : { blocked: data.blocked }),
      },
      logger,
    });
    return dashboard.success
      ? success({ ...plan.data, ...dashboard.data })
      : dashboard;
  }

  static async plan(
    data: PaymentPlanRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentPlanResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const today = todayIso();
      const until = data.until ?? defaultUntil(today);
      if (until < today) {
        return fail({
          message: t("errors.untilInPast"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const all = await db.transaction((tx) =>
        loadPaymentPlan(tx, data.companyId, today),
      );
      // In the horizon: everything due by `until`, plus every held, batched
      // or overdue bill (those need a decision whatever their date).
      const rows = all.filter(
        (row) => row.plannedDate <= until || row.status !== PlanStatus.PLANNED,
      );

      const shown = rows.filter(
        (row) =>
          (!data.status || row.status === data.status) &&
          (!data.blocked || planBlockers(row).length > 0),
      );
      const totals = new Map<
        string,
        {
          due: number;
          overdue: number;
          held: number;
          inBatch: number;
          discounts: number;
        }
      >();
      const days = new Map<
        string,
        { date: string; currency: string; cents: number; bills: number }
      >();
      for (const row of rows) {
        const total = totals.get(row.currency) ?? {
          due: 0,
          overdue: 0,
          held: 0,
          inBatch: 0,
          discounts: 0,
        };
        switch (row.status) {
          case PlanStatus.HELD:
            total.held += row.plannedCents;
            break;
          case PlanStatus.IN_BATCH:
            total.inBatch += row.plannedCents;
            break;
          case PlanStatus.OVERDUE:
            total.overdue += row.plannedCents;
            total.due += row.plannedCents;
            break;
          default:
            total.due += row.plannedCents;
        }
        if (
          row.discountCents !== null &&
          (row.status === PlanStatus.PLANNED ||
            row.status === PlanStatus.OVERDUE)
        ) {
          total.discounts += row.discountCents;
        }
        totals.set(row.currency, total);
      }

      for (const row of shown) {
        if (
          row.status === PlanStatus.PLANNED ||
          row.status === PlanStatus.OVERDUE
        ) {
          // Overdue bills land on today: that is when they can still go out.
          const date = row.plannedDate < today ? today : row.plannedDate;
          const key = `${date}|${row.currency}`;
          const day = days.get(key) ?? {
            date,
            currency: row.currency,
            cents: 0,
            bills: 0,
          };
          day.cents += row.plannedCents;
          day.bills += 1;
          days.set(key, day);
        }
      }

      const canManage = canManageCompanyDocuments(member.data.role);
      const withStatus = (status: PlanStatusValue): number =>
        rows.filter((row) => row.status === status).length;
      return success({
        scopeCompanyId: data.companyId,
        today,
        untilOut: until,
        companyCurrency: await loadCompanyCurrency(data.companyId),
        canManage,
        overdueCount: withStatus(PlanStatus.OVERDUE),
        heldCount: withStatus(PlanStatus.HELD),
        blockedCount: rows.filter((row) => planBlockers(row).length > 0).length,
        totals: [...totals.entries()]
          .toSorted(([left], [right]) => left.localeCompare(right))
          .map(([currency, total]) => ({
            currency,
            due: centsToAmount(total.due),
            overdue: centsToAmount(total.overdue),
            held: centsToAmount(total.held),
            inBatch: centsToAmount(total.inBatch),
            discounts: centsToAmount(total.discounts),
          })),
        days: [...days.values()]
          .toSorted(
            (left, right) =>
              left.date.localeCompare(right.date) ||
              left.currency.localeCompare(right.currency),
          )
          .map((day) => ({
            date: day.date,
            currency: day.currency,
            amount: centsToAmount(day.cents),
            bills: day.bills,
          })),
        rows: shown.map((row) => ({
          ...planRowOut(row),
          canChange: canManage && row.status !== PlanStatus.IN_BATCH,
        })),
      });
    } catch (error) {
      logger.error("Failed to load the payment plan", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
