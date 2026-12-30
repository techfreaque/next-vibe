import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  coveredDays,
  moneyUnit,
  numberColumn,
  type Scalar,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { TimeRange } from "next-vibe/dataflow/shared/fields";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import type { CashReserveResponse } from "./definition";
import { ReserveState } from "./enum";
import { scopedTranslation } from "./i18n";

type CashReserveFigures = Pick<
  CashReserveResponse,
  | "reserveStatus"
  | "cashFigure"
  | "requiredFigure"
  | "freeFigure"
  | "costFigure"
  | "paymentsFigure"
  | "receivablesFigure"
  | "lowestFigure"
  | "heldFigure"
  | "forecastDays"
  | "accountBalances"
>;

export function cashReserveFigures(
  data: CashReserveResponse,
  range: TimeRange | undefined,
  locale: CountryLanguage,
): CashReserveFigures {
  const { t } = scopedTranslation.scopedT(locale);
  const unit = moneyUnit(data.currency);
  const money = (value: string): string =>
    formatMoney(value, data.currency, locale);
  const amount = (value: string, note?: string): Scalar => ({
    kind: "scalar",
    unit,
    current: { value, state: "ready" },
    baseline: null,
    ...(note ? { note } : {}),
  });
  const detail =
    data.state === ReserveState.SHORT
      ? t("reserve.short", {
          cash: money(data.cash),
          required: money(data.requiredReserve),
        })
      : data.state === ReserveState.TIGHT
        ? t("reserve.tight", {
            date: data.breachDate ?? "",
            lowest: money(data.lowestBalance),
          })
        : t("reserve.ok", {
            free: money(data.freeCash),
            date: data.horizonEnd,
          });
  const state =
    data.state === ReserveState.SHORT
      ? "critical"
      : data.state === ReserveState.TIGHT
        ? "warning"
        : "ok";
  const items: Extract<SenseResult, { kind: "status" }>["items"] = [
    { key: "reserve", label: t(data.state), state, detail },
  ];
  if (!data.policy.saved) {
    items.push({
      key: "default-policy",
      label: t("reserve.defaultPolicyTitle"),
      state: "ok",
      detail: t("reserve.defaultPolicy"),
    });
  }
  if (data.excludedCurrencies.length > 0) {
    items.push({
      key: "other-currencies",
      label: t("fields.excludedCurrencies"),
      state: "warning",
      detail: t("reserve.excluded", {
        currencies: data.excludedCurrencies.join(", "),
      }),
    });
  }

  const days = data.days.filter(({ date }) => {
    const day = new Date(`${date}T00:00:00.000Z`);
    return !range || (day >= range.from && day < range.to);
  });
  return {
    reserveStatus: {
      kind: "status",
      items,
      note: `${t("fields.horizonEnd")} ${data.horizonEnd}`,
    },
    cashFigure: amount(data.cash),
    requiredFigure: amount(data.requiredReserve),
    freeFigure: amount(data.freeCash),
    costFigure: amount(
      data.monthlyCosts,
      `${t("fields.averageMonths")} ${data.policy.averageMonths} · ${t("fields.reserveMonths")} ${data.policy.reserveMonths}`,
    ),
    paymentsFigure: amount(
      data.plannedPayments,
      `${t("fields.plannedPaymentsBuffered")} ${money(data.plannedPaymentsBuffered)}`,
    ),
    receivablesFigure: amount(
      data.receivablesDue,
      `${t("fields.receivablesCounted")} ${money(data.receivablesCounted)}`,
    ),
    lowestFigure: amount(
      data.lowestBalance,
      `${t("fields.lowestDate")} ${data.lowestDate}`,
    ),
    heldFigure: amount(data.heldBills),
    forecastDays: {
      kind: "records",
      range: range && coveredDays(range),
      columns: [
        textColumn("date", t("fields.date")),
        numberColumn("outflow", t("fields.outflow"), unit),
        numberColumn("inflow", t("fields.inflow"), unit),
        numberColumn("balance", t("fields.balance"), unit),
      ],
      rows: days.map((day) => ({
        key: day.date,
        cells: {
          date: day.belowReserve
            ? `${day.date} · ${t("reserve.belowReserve")}`
            : day.date,
          outflow: day.outflow,
          inflow: day.inflow,
          balance: day.balance,
        },
      })),
      filteredTotal: days.length,
      nextCursor: null,
    },
    accountBalances: {
      kind: "records",
      columns: [
        textColumn("account", t("fields.account")),
        numberColumn("balance", t("fields.balance"), unit),
      ],
      rows: data.cashAccounts.map((account) => ({
        key: account.accountId,
        cells: {
          account: `${account.code} ${account.name}`,
          balance: account.balance,
        },
      })),
      filteredTotal: data.cashAccounts.length,
      nextCursor: null,
    },
  };
}
