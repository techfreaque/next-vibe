import "server-only";

import { eq } from "drizzle-orm";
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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { lastCompleteMonth } from "@/finance/ledger-trends/series";
import { formatCentsDecimal as centsToAmount } from "@/payment/bill/payment-batch/sepa-pain001";

import { cashReservePolicies } from "./db";
import type { CashReserveRequest, CashReserveResponse } from "./definition";
import { ReserveState, type ReserveStateValue } from "./enum";
import { cashReserveFigures } from "./figures";
import { scopedTranslation } from "./i18n";
import { cashReserveDashboard } from "./layout";
import {
  averageMonthlyCents,
  computeCashReserve,
  type ReserveState as ModelState,
} from "./model";
import {
  loadCashBalances,
  loadMonthlyRunningCosts,
  loadPlannedOutflows,
  loadReceivablesDue,
} from "./server";

export const DEFAULT_POLICY = {
  reserveMonths: 1,
  minimumAmount: "0.00",
  horizonDays: 30,
  outflowBufferPercent: 10,
  receivablesPercent: 0,
  averageMonths: 3,
} as const;

const STATE: Record<ModelState, ReserveStateValue> = {
  ok: ReserveState.OK,
  tight: ReserveState.TIGHT,
  short: ReserveState.SHORT,
};

export function canManageReserve(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export class CashReserveRepository {
  static async openDashboard(
    data: CashReserveRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CashReserveResponse>> {
    const report = await this.report(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    if (data.figures?.length) {
      return success({
        ...report.data,
        ...cashReserveFigures(report.data, data.range, locale),
      });
    }
    const { t } = scopedTranslation.scopedT(locale);
    const opened = await SenseDashboardRepository.open({
      shipped: cashReserveDashboard,
      title: t("reserve.title"),
      actor: { user, locale },
      companyId: data.companyId,
      canShare: report.data.canManage,
      period: data.period,
      editing: data.editing,
      defaultRange: {
        from: new Date(`${report.data.today}T00:00:00.000Z`),
        to: new Date(`${addDays(report.data.horizonEnd, 1)}T00:00:00.000Z`),
      },
      logger,
    });
    return opened.success
      ? success({ ...report.data, ...opened.data })
      : opened;
  }

  static async report(
    data: CashReserveRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CashReserveResponse>> {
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
      const result = await db.transaction(
        async (tx) => {
          const [company] = await tx
            .select({ id: companies.id, currency: companies.currency })
            .from(companies)
            .where(eq(companies.id, data.companyId))
            .limit(1);
          if (!company) {
            return null;
          }
          const currency = (company.currency ?? "EUR").toUpperCase();
          const [saved] = await tx
            .select()
            .from(cashReservePolicies)
            .where(eq(cashReservePolicies.companyId, data.companyId))
            .limit(1);
          const policy = saved
            ? {
                reserveMonths: Number(saved.reserveMonths),
                minimumAmount: Number(saved.minimumAmount).toFixed(2),
                horizonDays: saved.horizonDays,
                outflowBufferPercent: Number(saved.outflowBufferPercent),
                receivablesPercent: Number(saved.receivablesPercent),
                averageMonths: saved.averageMonths,
                saved: true,
              }
            : { ...DEFAULT_POLICY, saved: false };

          const now = new Date();
          const today = now.toISOString().slice(0, 10);
          const horizonEnd = addDays(today, policy.horizonDays);
          const cashAccounts = await loadCashBalances(tx, company.id, today);
          const costMonths = await loadMonthlyRunningCosts(
            tx,
            company,
            lastCompleteMonth(now),
            policy.averageMonths,
          );
          const planned = await loadPlannedOutflows(
            tx,
            company.id,
            currency,
            today,
            horizonEnd,
          );
          const receivables = await loadReceivablesDue(
            tx,
            company.id,
            currency,
            horizonEnd,
          );
          const cashCents = cashAccounts.reduce((sum, a) => sum + a.cents, 0);
          const monthlyCostCents = averageMonthlyCents(
            costMonths.map((month) => month.cents),
          );
          const reserve = computeCashReserve({
            cashCents,
            monthlyCostCents,
            policy: {
              reserveMonths: policy.reserveMonths,
              minimumCents: Math.round(Number(policy.minimumAmount) * 100),
              horizonDays: policy.horizonDays,
              outflowBufferPercent: policy.outflowBufferPercent,
              receivablesPercent: policy.receivablesPercent,
            },
            outflows: planned.outflows,
            inflows: receivables,
            today,
          });
          return {
            currency,
            today,
            horizonEnd,
            policy,
            cashAccounts,
            cashCents,
            costMonths,
            monthlyCostCents,
            planned,
            reserve,
          };
        },
        // Not read only: the payment plan takes row-share locks on bills.
        { isolationLevel: "repeatable read" },
      );
      if (!result) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { reserve } = result;
      return success({
        currency: result.currency,
        today: result.today,
        horizonEnd: result.horizonEnd,
        canManage: canManageReserve(member.data.role),
        policy: result.policy,
        state: STATE[reserve.state],
        cash: centsToAmount(result.cashCents),
        cashAccounts: result.cashAccounts.map((account) => ({
          accountId: account.accountId,
          code: account.code,
          name: account.name,
          balance: centsToAmount(account.cents),
        })),
        monthlyCosts: centsToAmount(result.monthlyCostCents),
        costMonths: result.costMonths.map((month) => ({
          month: month.month,
          amount: centsToAmount(month.cents),
        })),
        requiredReserve: centsToAmount(reserve.requiredCents),
        plannedPayments: centsToAmount(reserve.outflowCents),
        plannedPaymentsBuffered: centsToAmount(reserve.bufferedOutflowCents),
        heldBills: centsToAmount(result.planned.heldCents),
        receivablesDue: centsToAmount(reserve.inflowCents),
        receivablesCounted: centsToAmount(reserve.countedInflowCents),
        projectedCash: centsToAmount(reserve.projectedCents),
        lowestBalance: centsToAmount(reserve.lowestCents),
        lowestDate: reserve.lowestDate,
        headroom: centsToAmount(reserve.headroomCents),
        freeCash: centsToAmount(reserve.freeCashCents),
        breachDate: reserve.breachDate,
        days: reserve.days.map((day) => ({
          date: day.date,
          outflow: centsToAmount(day.outflowCents),
          inflow: centsToAmount(day.inflowCents),
          balance: centsToAmount(day.balanceCents),
          belowReserve: day.balanceCents < reserve.requiredCents,
        })),
        excludedCurrencies: result.planned.otherCurrencies,
      });
    } catch (error) {
      logger.error("Failed to compute the cash reserve", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
