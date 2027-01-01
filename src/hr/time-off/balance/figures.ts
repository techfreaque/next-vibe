import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { textColumn } from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseLink,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";

import { type HrT, scopedTranslation } from "../../i18n";
import { formatAmount } from "../../shared/format";
import { HR_ALLOCATE_ALIAS } from "../allocation/create/constants";
import { HR_ALLOCATIONS_ALIAS } from "../allocation/list/constants";
import { HR_TIME_OFF_ALIAS } from "../request/list/constants";
import type { TimeOffBalanceResponseOutput } from "./definition";
import { BALANCES_PAGE_SIZE } from "./layout";

export function leaveBalancePage(total: number, page: number): number {
  return Math.min(page, Math.max(1, Math.ceil(total / BALANCES_PAGE_SIZE)));
}

type Balance = TimeOffBalanceResponseOutput["balances"][number];

/** One line per person: a second limited type only once somebody uses it. */
function balanceLines(balances: readonly Balance[]): Balance[] {
  const seen = new Set<string>();
  return balances.filter((balance) => {
    if (balance.remaining === null) {
      return false;
    }
    const first = !seen.has(balance.employeeId);
    seen.add(balance.employeeId);
    return (
      first ||
      balance.allocated +
        balance.carriedOut +
        balance.taken +
        balance.pending !==
        0
    );
  });
}

/** The one step that fits the line; the rest is on the page of the person. */
function nextStep(
  balance: Balance,
  companyId: string,
  year: number,
  t: HrT,
): SenseLink {
  const { employeeId, typeId } = balance;
  if (balance.allowanceEntered && balance.taken + balance.pending > 0) {
    return {
      tool: HR_TIME_OFF_ALIAS,
      label: t("balance.requests"),
      data: { companyId, employeeId, typeId, year: String(year) },
    };
  }
  return !balance.allowanceEntered
    ? {
        tool: HR_ALLOCATE_ALIAS,
        label: t("allocationCreate.titleShort"),
        data: { employeeId, typeId, year },
      }
    : {
        tool: HR_ALLOCATIONS_ALIAS,
        label: t("balance.grants"),
        data: { companyId, employeeId, typeId, year },
      };
}

/** Last year's rest: one step moves it into this year. */
function takeOver(
  { employeeId, typeId, unit, lastYearLeft }: Balance,
  year: number,
  locale: CountryLanguage,
  t: HrT,
): SenseLink[] {
  if (lastYearLeft <= 0) {
    return [];
  }
  const years = { year: String(year - 1), next: String(year) };
  return [
    {
      tool: HR_ALLOCATE_ALIAS,
      label: t("balance.takeOver", {
        amount: formatAmount(lastYearLeft, unit, locale),
        year: years.year,
      }),
      data: {
        employeeId,
        typeId,
        year,
        amount: lastYearLeft,
        carryFromYear: year - 1,
        note: t("allocationCreate.carry.note", years),
      },
    },
  ];
}

export function leaveBalanceLineCount(balances: readonly Balance[]): number {
  return balanceLines(balances).length;
}

export function leaveBalanceFigure(
  { balances, yearApplied, selectedCompanyId }: TimeOffBalanceResponseOutput,
  page: number,
  locale: CountryLanguage,
  canManage: boolean,
): Extract<SenseResult, { kind: "records" }> {
  const { t } = scopedTranslation.scopedT(locale);
  const lines = balanceLines(balances);
  const severalTypes = new Set(lines.map((line) => line.typeId)).size > 1;
  const start = (leaveBalancePage(lines.length, page) - 1) * BALANCES_PAGE_SIZE;
  /** Sick leave and other kinds without a limit, where there is any. */
  const unlimitedOf = (employeeId: string): string =>
    balances
      .filter(
        (balance) =>
          balance.employeeId === employeeId &&
          balance.remaining === null &&
          balance.taken + balance.pending > 0,
      )
      .map((balance) => `${balance.typeName}: ${balance.why}`)
      .join(" · ");
  const rows = lines
    .slice(start, start + BALANCES_PAGE_SIZE)
    .map((balance) => ({
      key: `${balance.employeeId}-${balance.typeId}`,
      cells: {
        employee: balance.employeeName,
        ...(severalTypes ? { type: balance.typeName } : {}),
        remaining: balance.left,
        why: [balance.why, unlimitedOf(balance.employeeId)]
          .filter(Boolean)
          .join(" · "),
      },
      actions: selectedCompanyId
        ? [
            ...(canManage ? takeOver(balance, yearApplied, locale, t) : []),
            nextStep(balance, selectedCompanyId, yearApplied, t),
          ]
        : undefined,
      link: {
        tool: "hr-employee",
        urlPathParams: { employeeId: balance.employeeId },
      },
    }));
  return {
    kind: "records",
    columns: [
      textColumn("employee", t("fields.employeeId.label")),
      ...(severalTypes ? [textColumn("type", t("fields.typeId.label"))] : []),
      {
        ...textColumn(
          "remaining",
          t("balance.leftIn", { year: String(yearApplied) }),
        ),
        compactLead: true,
      },
      textColumn("why", t("response.why")),
    ],
    rows,
    filteredTotal: lines.length,
    nextCursor: null,
  };
}
