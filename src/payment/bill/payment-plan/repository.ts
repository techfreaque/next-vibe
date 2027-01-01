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

import { resolveCompanyDebtorBank } from "../payment-batch/model";
import { bankPayDay } from "../payment-batch/problems";
import type { PaymentPlanRequest, PaymentPlanResponse } from "./definition";
import { PlanStatus, type PlanStatusValue } from "./enum";
import { paymentPlanFigures } from "./figures";
import { scopedTranslation } from "./i18n";
import { paymentPlanDashboard } from "./layout";
import {
  centsToAmount,
  loadCompanyCurrency,
  loadPaymentPlan,
  type PlanRow,
  planRowOut,
  todayIso,
} from "./shared/load-plan";

/** Default horizon: four weeks ahead. */
function defaultUntil(today: string): string {
  const date = new Date(`${today}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 28);
  return date.toISOString().slice(0, 10);
}

/**
 * Somebody has to do something before this bill can go out. Held bills and
 * those in a run have their own part of the total, so they never count twice.
 */
function isBlocked(row: PlanRow): boolean {
  return row.status === PlanStatus.PLANNED && row.problems.length > 0;
}

/** Cents per currency; the parts of `open` and, beside them, what is overdue. */
const NO_TOTALS = {
  open: 0,
  due: 0,
  blocked: 0,
  later: 0,
  overdue: 0,
  held: 0,
  inBatch: 0,
  awaitingBank: 0,
  discounts: 0,
};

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
        ...paymentPlanFigures(plan.data, locale),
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
        ...(data.overdue === undefined ? {} : { overdue: data.overdue }),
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
      const canManage = canManageCompanyDocuments(member.data.role);
      const { all, payingIban } = await db.transaction(async (tx) => ({
        all: await loadPaymentPlan(
          tx,
          data.companyId,
          today,
          data.changedRunId,
        ),
        payingIban: canManage
          ? ((await resolveCompanyDebtorBank(tx, data.companyId))?.debtorIban ??
            null)
          : null,
      }));
      // In the horizon: everything due by `until`, plus every overdue bill and
      // every one that is not simply planned, whatever its date.
      const rows = all.filter(
        (row) =>
          row.plannedDate <= until ||
          row.overdue ||
          row.status !== PlanStatus.PLANNED,
      );

      const shown = rows.filter(
        (row) =>
          (!data.status || row.status === data.status) &&
          (!data.overdue || row.overdue) &&
          (!data.blocked || isBlocked(row)),
      );
      const totals = new Map<string, typeof NO_TOTALS>();
      const days = new Map<
        string,
        { date: string; currency: string; cents: number; bills: number }
      >();
      const inHorizon = new Set(rows);
      for (const row of all) {
        const total = totals.get(row.currency) ?? { ...NO_TOTALS };
        totals.set(row.currency, total);
        total.open += row.openCents;
        if (!inHorizon.has(row)) {
          total.later += row.openCents;
          continue;
        }
        // What a planned payment leaves open: a discount, or the rest of a part payment.
        total[row.manualAmount ? "later" : "discounts"] +=
          row.openCents - row.plannedCents;
        // Every overdue bill, also held or in a run, as the bill list adds them up.
        total.overdue += row.overdue ? row.openCents : 0;
        switch (row.status) {
          case PlanStatus.HELD:
            total.held += row.plannedCents;
            break;
          case PlanStatus.IN_BATCH:
            total.inBatch += row.plannedCents;
            break;
          case PlanStatus.AWAITING_BANK:
            total.awaitingBank += row.plannedCents;
            break;
          default:
            total[isBlocked(row) ? "blocked" : "due"] += row.plannedCents;
        }
      }

      for (const row of shown) {
        // A day that is over lands on today: the bill can still go out then.
        const date = bankPayDay(row.plannedDate, today);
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

      const withStatus = (status: PlanStatusValue): number =>
        rows.filter((row) => row.status === status).length;
      return success({
        scopeCompanyId: data.companyId,
        today,
        untilOut: until,
        payingIban,
        companyCurrency: await loadCompanyCurrency(data.companyId),
        canManage,
        overdueCount: rows.filter((row) => row.overdue).length,
        heldCount: withStatus(PlanStatus.HELD),
        blockedCount: rows.filter(isBlocked).length,
        totals: [...totals.entries()]
          .toSorted(([left], [right]) => left.localeCompare(right))
          .map(([currency, total]) => ({
            currency,
            open: centsToAmount(total.open),
            later: centsToAmount(total.later),
            due: centsToAmount(total.due),
            blocked: centsToAmount(total.blocked),
            overdue: centsToAmount(total.overdue),
            held: centsToAmount(total.held),
            inBatch: centsToAmount(total.inBatch),
            awaitingBank: centsToAmount(total.awaitingBank),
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
          canChange:
            canManage &&
            row.status !== PlanStatus.IN_BATCH &&
            row.status !== PlanStatus.AWAITING_BANK,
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
