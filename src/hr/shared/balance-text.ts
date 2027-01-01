/**
 * Why somebody has the days they have: allowance, approved and waiting leave
 * with their dates, in words. One text for the balance report, the employee
 * page, the request form and every other surface.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { TimeOffRequestStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { formatAmount, formatDayRange } from "./format";
import type { TimeOffBalance } from "./time-off";

/**
 * What is left, in words. Zero because nobody entered an allowance is said as
 * such: it is not zero because every day is used.
 */
function describeLeft(
  balance: TimeOffBalance,
  year: number,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  if (balance.remaining === null) {
    return t("widget.unlimited");
  }
  if (!balance.allowanceEntered && balance.remaining === 0) {
    return t("balance.notEntered");
  }
  const left = formatAmount(balance.remaining, balance.unit, locale);
  // Days still waiting in last year are part of the answer, not a footnote.
  return balance.lastYearLeft > 0
    ? t("balance.plusLastYear", {
        left,
        amount: formatAmount(balance.lastYearLeft, balance.unit, locale),
        year: String(year - 1),
      })
    : left;
}

/** The row every surface shows for one person, one kind of leave and one year. */
export function balanceRow(
  balance: TimeOffBalance,
  employeeName: string,
  year: number,
  locale: CountryLanguage,
): Omit<TimeOffBalance, "requiresAllocation" | "absences"> & {
  employeeName: string;
  left: string;
  why: string;
} {
  return {
    employeeId: balance.employeeId,
    employeeName,
    typeId: balance.typeId,
    typeName: balance.typeName,
    unit: balance.unit,
    allowanceEntered: balance.allowanceEntered,
    allocated: balance.allocated,
    carriedIn: balance.carriedIn,
    carriedOut: balance.carriedOut,
    taken: balance.taken,
    pending: balance.pending,
    remaining: balance.remaining,
    lastYearLeft: balance.lastYearLeft,
    left: describeLeft(balance, year, locale),
    why: explainBalance(balance, year, locale),
  };
}

/** More dates than this make the sentence unreadable. */
const DATES_SHOWN = 3;

function explainBalance(
  balance: TimeOffBalance,
  year: number,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const amount = (value: number): string =>
    formatAmount(value, balance.unit, locale);
  const dates = (status: string): string => {
    const absences = balance.absences.filter((row) => row.status === status);
    const shown = absences
      .slice(0, DATES_SHOWN)
      .map((row) => formatDayRange(row.startDate, row.endDate, locale));
    const more = absences.length - shown.length;
    return [
      ...shown,
      ...(more > 0 ? [t("balance.why.more", { count: String(more) })] : []),
    ].join("; ");
  };
  const { carriedIn, carriedOut } = balance;
  const granted = balance.allocated - carriedIn + carriedOut;
  const parts = [
    ...(balance.requiresAllocation && balance.allowanceEntered
      ? [t("balance.why.allowance", { amount: amount(granted) })]
      : []),
    ...(carriedIn > 0
      ? [
          t("balance.why.carriedIn", {
            amount: amount(carriedIn),
            year: String(year - 1),
          }),
        ]
      : []),
    ...(carriedOut > 0
      ? [
          t("balance.why.carriedOut", {
            amount: amount(carriedOut),
            year: String(year + 1),
          }),
        ]
      : []),
    ...(balance.taken > 0
      ? [
          t("balance.why.approved", {
            amount: amount(balance.taken),
            dates: dates(TimeOffRequestStatus.APPROVED),
          }),
        ]
      : []),
    ...(balance.pending > 0
      ? [
          t("balance.why.waiting", {
            amount: amount(balance.pending),
            dates: dates(TimeOffRequestStatus.SUBMITTED),
          }),
        ]
      : []),
    ...(balance.lastYearLeft > 0
      ? [
          t("balance.why.lastYear", {
            amount: amount(balance.lastYearLeft),
            year: String(year - 1),
          }),
        ]
      : []),
  ].join(", ");
  if (balance.requiresAllocation && !balance.allowanceEntered) {
    return [t("balance.why.noAllowance", { year: String(year) }), parts]
      .filter(Boolean)
      .join(" ");
  }
  return parts || t("balance.why.nothing");
}
