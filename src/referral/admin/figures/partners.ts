/** What partners earned, what they can still be paid and whom they brought in. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  coveredDays,
  dateColumn,
  type Extras,
  moneyFigure,
  moneyUnit,
  numberColumn,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseLink,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";
import { formatAnalyticsValue } from "next-vibe/unified-ui/analytics/format";

import { USERS_VIEW_ALIAS } from "@/users/view/constants";

import { centsToUsd } from "../../analytics/overview";
import {
  OPEN_PAYOUT_STATUSES,
  type PartnerBalance,
  queryCodeOwners,
  queryEarningsByLevel,
  queryOwnerPayouts,
  queryPartnerBalances,
  queryReferredUsers,
  type ReferralScopeFilters,
  type TimeSpan,
} from "../../analytics/queries";
import { PayoutCurrencyDB, PayoutStatus, PayoutStatusDB } from "../../enum";
import { scopedTranslation as referralTranslation } from "../../i18n";
import {
  REFERRAL_CODE_REPORT_PAYOUTS_LIMIT,
  REFERRAL_CODE_REPORT_USERS_LIMIT,
} from "../code/constants";
import { scopedTranslation } from "../code/i18n";
import type { ReferralProgramFiguresResponseOutput } from "./definition";

const DOLLARS = moneyUnit("USD");
/** Below this much free money a payout queue needs a look. */
const LOW_BALANCE_CENTS = 1000;
const LOW_BALANCE_SHARE = 0.25;

const PARTNER_FIGURES = [
  "balanceFree",
  "balanceOpen",
  "balanceConfirmed",
  "balancePaidOut",
  "balanceCheck",
  "commissionByLevel",
  "referredAccounts",
  "partnerPayouts",
] as const;
type PartnerFigures = Pick<
  ReferralProgramFiguresResponseOutput,
  (typeof PARTNER_FIGURES)[number]
>;

/** Whether somebody asks for a figure that is not one of the partner figures. */
export function wantsProgramFigures(
  asked: readonly string[] | undefined,
): boolean {
  return (
    !asked?.length ||
    asked.some((name) => PARTNER_FIGURES.every((figure) => figure !== name))
  );
}

/** The open requests of a partner against what is left to pay them. */
function balanceState({
  freeCents,
  openPayoutCents,
}: PartnerBalance): "critical" | "warning" | "ok" {
  if (freeCents < 0) {
    return "critical";
  }
  return openPayoutCents > 0 &&
    freeCents < Math.max(LOW_BALANCE_CENTS, openPayoutCents * LOW_BALANCE_SHARE)
    ? "warning"
    : "ok";
}

export async function partnerFigures({
  asked,
  filters,
  range,
  payoutsTool,
  locale,
}: {
  asked: readonly string[] | undefined;
  filters: ReferralScopeFilters;
  range: TimeSpan;
  payoutsTool: string;
  locale: CountryLanguage;
}): Promise<PartnerFigures> {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: translateState } = referralTranslation.scopedT(locale);
  const wants = (...names: (keyof PartnerFigures)[]): boolean =>
    wantsFigure(asked, ...names);
  const oneCode = filters.codeId !== undefined;
  const wantsBalance = wants(
    "balanceFree",
    "balanceOpen",
    "balanceConfirmed",
    "balancePaidOut",
    "balanceCheck",
  );
  const [owners, levels, accounts, payouts] = await Promise.all([
    wantsBalance ? queryCodeOwners(filters) : [],
    wants("commissionByLevel") ? queryEarningsByLevel(filters, range) : null,
    wants("referredAccounts")
      ? queryReferredUsers(filters, REFERRAL_CODE_REPORT_USERS_LIMIT)
      : null,
    wants("partnerPayouts")
      ? queryOwnerPayouts(filters, REFERRAL_CODE_REPORT_PAYOUTS_LIMIT)
      : null,
  ]);
  const balances = [...(await queryPartnerBalances(owners)).values()];
  const total = (key: keyof PartnerBalance): number =>
    centsToUsd(balances.reduce((sum, balance) => sum + balance[key], 0));
  const money = (value: number): string =>
    formatAnalyticsValue(value, {
      format: "currency",
      currency: "USD",
      locale,
    });
  const payoutQueue: SenseLink = {
    tool: payoutsTool,
    label: t("get.widget.payouts.openAll"),
    ...(oneCode && owners[0] ? { data: { userId: owners[0] } } : {}),
  };
  const amount = (
    name: keyof PartnerFigures,
    value: number,
    extras?: Extras,
  ): ReturnType<typeof moneyFigure> | undefined =>
    wants(name)
      ? moneyFigure([{ currency: "USD", amount: value }], "USD", extras)
      : undefined;
  const states = balances.map(balanceState);
  const worst =
    (["critical", "warning"] as const).find((state) =>
      states.includes(state),
    ) ?? "ok";

  return {
    balanceFree: amount("balanceFree", total("freeCents"), {
      note: `${t("get.widget.balance.available")}: ${money(total("availableCents"))}`,
    }),
    balanceOpen: amount("balanceOpen", total("openPayoutCents"), {
      link: payoutQueue,
    }),
    balanceConfirmed: amount("balanceConfirmed", total("confirmedCents"), {
      note: `${t("get.widget.balance.pending")}: ${money(total("pendingCents"))}`,
    }),
    balancePaidOut: amount("balancePaidOut", total("paidOutCents")),
    balanceCheck: wants("balanceCheck")
      ? {
          kind: "status",
          items: [
            {
              key: "queue",
              label: t(
                worst === "critical"
                  ? "get.widget.balance.overCommitted"
                  : worst === "warning"
                    ? "get.widget.balance.low"
                    : "get.widget.balance.covered",
              ),
              state: worst,
              link: payoutQueue,
            },
          ],
        }
      : undefined,
    commissionByLevel: levels
      ? {
          kind: "groups",
          range: coveredDays(range),
          note: oneCode ? t("get.widget.levels.subtitle") : undefined,
          columns: [
            textColumn("level", t("get.widget.levels.dimension")),
            numberColumn("count", t("get.widget.levels.count")),
            numberColumn("totalUsd", t("get.widget.levels.total"), DOLLARS),
            numberColumn("pendingUsd", t("get.widget.levels.pending"), DOLLARS),
            numberColumn(
              "confirmedUsd",
              t("get.widget.levels.confirmed"),
              DOLLARS,
            ),
            numberColumn(
              "canceledUsd",
              t("get.widget.levels.canceled"),
              DOLLARS,
            ),
          ],
          rows: levels.map((row) => ({
            key: String(row.level),
            cells: {
              level:
                row.level === 0
                  ? t("get.widget.levels.direct")
                  : t("get.widget.levels.upline", { level: row.level }),
              count: row.count,
              totalUsd: centsToUsd(row.pendingCents + row.confirmedCents),
              pendingUsd: centsToUsd(row.pendingCents),
              confirmedUsd: centsToUsd(row.confirmedCents),
              canceledUsd: centsToUsd(row.canceledCents),
            },
          })),
          filteredTotal: levels.length,
          nextCursor: null,
        }
      : undefined,
    referredAccounts: accounts
      ? {
          kind: "records",
          note: t("get.widget.users.subtitle", {
            shown: accounts.rows.length,
            total: accounts.total,
          }),
          columns: [
            textColumn("email", t("get.widget.users.dimension")),
            dateColumn("signedUpAt", t("get.widget.users.signedUpAt")),
            numberColumn("payments", t("get.widget.users.payments")),
            numberColumn("revenueUsd", t("get.widget.users.revenue"), DOLLARS),
            numberColumn(
              "commissionUsd",
              t("get.widget.users.commission"),
              DOLLARS,
            ),
          ],
          rows: accounts.rows.map((row) => ({
            key: row.userId,
            cells: {
              email: row.email,
              signedUpAt: row.signedUpAt.toISOString(),
              payments: row.payments,
              revenueUsd: centsToUsd(row.revenueCents),
              commissionUsd: centsToUsd(row.commissionCents),
            },
            link: { tool: USERS_VIEW_ALIAS, data: { userId: row.userId } },
          })),
          filteredTotal: accounts.total,
          nextCursor: null,
        }
      : undefined,
    partnerPayouts: payouts
      ? {
          kind: "records",
          note: oneCode ? t("get.widget.payouts.subtitle") : undefined,
          link: payoutQueue,
          columns: [
            ...(oneCode ? [] : [textColumn("partner", t("get.widget.owner"))]),
            dateColumn("createdAt", t("get.widget.payouts.requestedAt")),
            statusColumn("status", t("get.widget.status")),
            textColumn("currency", t("get.widget.payouts.paidIn")),
            dateColumn("processedAt", t("get.widget.payouts.processedAt")),
            numberColumn("amountUsd", t("get.widget.payouts.amount"), DOLLARS),
          ],
          rows: payouts.map((row) => ({
            key: row.id,
            tone: payoutTone(row.status),
            cells: {
              partner: row.ownerEmail,
              createdAt: row.createdAt.toISOString(),
              status: named(PayoutStatusDB, row.status, translateState),
              currency: named(PayoutCurrencyDB, row.currency, translateState),
              processedAt: row.processedAt?.toISOString() ?? null,
              amountUsd: centsToUsd(row.amountCents),
            },
            link: { tool: payoutsTool, data: { requestId: row.id } },
          })),
          filteredTotal: payouts.length,
          nextCursor: null,
        }
      : undefined,
  };
}

function named<TValue extends string>(
  known: readonly TValue[],
  value: string,
  translate: (key: TValue) => string,
): string {
  const key = known.find((item) => item === value);
  return key ? translate(key) : value;
}

type RowTone = Extract<
  SenseResult,
  { kind: "records" }
>["rows"][number]["tone"];

function payoutTone(status: string): RowTone {
  if (OPEN_PAYOUT_STATUSES.includes(status)) {
    return "warning";
  }
  return status === PayoutStatus.COMPLETED ? "good" : "quiet";
}
