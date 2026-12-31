/**
 * Referral Code Report (admin) - Repository
 * Server-only.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import {
  resolveAnalyticsWindow,
  serializeWindow,
} from "next-vibe/unified-ui/analytics/window";

import { centsToUsd, previousSpan } from "../../analytics/overview";
import {
  queryCodeHeader,
  queryEarningsByLevel,
  queryOwnerPayouts,
  queryPartnerBalances,
  queryReferredUsers,
  querySeries,
  queryTotals,
} from "../../analytics/queries";
import { buildKpis, buildTrend } from "../../analytics/rows";
import { PayoutCurrencyDB, PayoutStatusDB } from "../../enum";
import { REFERRAL_OVERVIEW_ALIAS } from "../overview/constants";
import {
  REFERRAL_CODE_REPORT_PAYOUTS_LIMIT,
  REFERRAL_CODE_REPORT_USERS_LIMIT,
} from "./constants";
import type {
  ReferralCodeReportGetRequestOutput,
  ReferralCodeReportGetResponseOutput,
} from "./definition";
import type { ReferralCodeReportT } from "./i18n";
import { referralCodeDashboard } from "./layout";

type PayoutCurrencyValue = (typeof PayoutCurrencyDB)[number];
type PayoutStatusValue = (typeof PayoutStatusDB)[number];

/** Everything there is to say about a code that exists. */
type CodeReport = Required<Omit<ReferralCodeReportGetResponseOutput, "view">>;

function asCurrency(value: string): PayoutCurrencyValue | null {
  return PayoutCurrencyDB.find((currency) => currency === value) ?? null;
}

function asStatus(value: string): PayoutStatusValue | null {
  return PayoutStatusDB.find((status) => status === value) ?? null;
}

export const ReferralCodeReportRepository = {
  async openDashboard(
    data: ReferralCodeReportGetRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: ReferralCodeReportT,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReferralCodeReportGetResponseOutput>> {
    const { code, granularity, period, editing } = data;
    const dashboard = {
      shipped: referralCodeDashboard,
      actor: { user, locale },
      companyId: null,
      canShare: true,
      period,
      editing,
      logger,
    };
    if (!code) {
      return SenseDashboardRepository.open({
        ...dashboard,
        title: t("get.title"),
        // The layout is the same for every code and can change without one.
        notice: editing
          ? undefined
          : {
              title: t("get.widget.pickTitle"),
              message: t("get.widget.pickCode"),
              action: {
                tool: REFERRAL_OVERVIEW_ALIAS,
                label: t("get.widget.browseCodes"),
              },
            },
      });
    }
    const preset = period ? sensePeriodRange(period) : null;
    const report = await ReferralCodeReportRepository.getReport(
      preset
        ? {
            ...data,
            code,
            range: AnalyticsRange.CUSTOM,
            from: preset.from.toISOString().slice(0, 10),
            to: new Date(preset.to.getTime() - 1).toISOString().slice(0, 10),
          }
        : { ...data, code },
      logger,
      t,
    );
    if (!report.success) {
      return report;
    }
    const { window: covered } = report.data;
    const opened = await SenseDashboardRepository.open({
      ...dashboard,
      title: report.data.header.code,
      defaultRange: {
        from: new Date(covered.from),
        to: new Date(Date.parse(covered.to) + 86_400_000),
      },
      defaultSourceParams: covered.previousFrom
        ? undefined
        : { compare: false },
      sourceParams: { code, granularity },
    });
    return opened.success
      ? success({ ...report.data, ...opened.data })
      : opened;
  },

  async getReport(
    data: ReferralCodeReportGetRequestOutput & { code: string },
    logger: EndpointLogger,
    t: ReferralCodeReportT,
  ): Promise<ResponseType<CodeReport>> {
    try {
      const header = await queryCodeHeader(data.code);
      if (!header) {
        return fail({
          message: t("errors.codeNotFound", { code: data.code }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const filters = { codeId: header.codeId };
      const win = resolveAnalyticsWindow(data, new Date(), header.createdAt);
      const range = { from: win.from, to: win.to };
      const prevRange = previousSpan(win);
      const [current, previous, series, levels, referred, balances, payouts] =
        await Promise.all([
          queryTotals(filters, range),
          prevRange ? queryTotals(filters, prevRange) : Promise.resolve(null),
          querySeries(filters, range, win.bucket),
          queryEarningsByLevel(filters, range),
          queryReferredUsers(filters, REFERRAL_CODE_REPORT_USERS_LIMIT),
          queryPartnerBalances([header.ownerUserId]),
          queryOwnerPayouts(filters, REFERRAL_CODE_REPORT_PAYOUTS_LIMIT),
        ]);
      const balance = balances.get(header.ownerUserId);
      return success({
        window: serializeWindow(win),
        header: {
          ...header,
          createdAt: header.createdAt.toISOString(),
        },
        kpis: buildKpis(current, previous),
        funnel: [
          { key: "clicks", value: current.clicks },
          { key: "leads", value: current.leads },
          { key: "signups", value: current.signups },
          { key: "payers", value: current.payers },
        ],
        trend: buildTrend(win, series),
        balance: {
          confirmedUsd: centsToUsd(balance?.confirmedCents ?? 0),
          pendingUsd: centsToUsd(balance?.pendingCents ?? 0),
          paidOutUsd: centsToUsd(balance?.paidOutCents ?? 0),
          openPayoutUsd: centsToUsd(balance?.openPayoutCents ?? 0),
          availableUsd: centsToUsd(balance?.availableCents ?? 0),
          freeUsd: centsToUsd(balance?.freeCents ?? 0),
        },
        earningsByLevel: levels.map((row) => ({
          level: row.level,
          count: row.count,
          pendingUsd: centsToUsd(row.pendingCents),
          confirmedUsd: centsToUsd(row.confirmedCents),
          canceledUsd: centsToUsd(row.canceledCents),
        })),
        referredUsers: referred.rows.map((row) => ({
          userId: row.userId,
          email: row.email,
          name: row.name,
          signedUpAt: row.signedUpAt.toISOString(),
          payments: row.payments,
          revenueUsd: centsToUsd(row.revenueCents),
          commissionUsd: centsToUsd(row.commissionCents),
          lastPaymentAt: row.lastPaymentAt?.toISOString() ?? null,
        })),
        referredTotal: referred.total,
        payouts: payouts.flatMap((row) => {
          const currency = asCurrency(row.currency);
          const status = asStatus(row.status);
          return currency && status
            ? [
                {
                  id: row.id,
                  amountUsd: centsToUsd(row.amountCents),
                  currency,
                  status,
                  createdAt: row.createdAt.toISOString(),
                  processedAt: row.processedAt?.toISOString() ?? null,
                },
              ]
            : [];
        }),
      });
    } catch (error) {
      logger.error("Failed to build referral code report", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  },
};
