import accounts from "@/chart-of-accounts/account/list/definition";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import candidates from "@/finance/bank/candidates/definition";
import { BANK_FIGURES_ALIAS } from "@/finance/bank/figures/constants";
import followup from "@/finance/bank/followup/definition";
import { scopedTranslation } from "@/finance/bank/i18n";
import list, { type BankListResponse } from "@/finance/bank/list/definition";
import split from "@/finance/bank/split/definition";

import { noon, REST_LINE_ID } from "../../samples/app-samples";
import { documentsFor } from "../../samples/settled";
import type { SampleCompany } from "../company";
import { found, pageOf, sampleAnswer } from "./answer";
import { settleBill } from "./bills";
import { settleInvoice } from "./invoices";

type BankLine = BankListResponse["lines"][number];
type Allocation = NonNullable<
  typeof candidates.GET.types.ResponseOutput.splits
>[number];

/** What was on the account before the first line. */
const OPENING_BALANCE = 48_240;

/** What the visitor linked a line to, by line. */
const links = new WeakMap<SampleCompany, Map<string, Allocation[]>>();

function linksOf(company: SampleCompany): Map<string, Allocation[]> {
  const known = links.get(company) ?? new Map<string, Allocation[]>();
  links.set(company, known);
  return known;
}

function total(lines: readonly BankLine[]): string {
  return lines.reduce((sum, line) => sum + Number(line.amount), 0).toFixed(2);
}

function changeLine(
  company: SampleCompany,
  lineId: string,
  change: Partial<BankLine>,
): void {
  const { bank } = company.records;
  company.change({
    bank: {
      ...bank,
      lines: bank.lines.map((line) =>
        line.id === lineId ? { ...line, ...change } : line,
      ),
    },
  });
}

/** The panel "accounts and totals": lines, and what is on the account. */
function figuresOf(
  { records: { bank }, locale }: SampleCompany,
  open: number,
  opening: number,
  closing: number,
): BankListResponse["view"]["blocks"] {
  const { t } = scopedTranslation.scopedT(locale);
  const all = bank.lines.length;
  const unit = {
    kind: "money" as const,
    precision: 2,
    currency: bank.selectedCurrency ?? "",
    scale: "decimal" as const,
  };
  const count = { kind: "count" as const };
  return (
    [
      ["open", t("figureNames.open"), open, count],
      ["matched", t("figureNames.matched"), all - open, count],
      ["total", t("figureNames.total"), all, count],
      ["bankOpening", t("balances.bankOpening"), opening, unit],
      [
        "statementNet",
        t("reconciliation.statementNet"),
        closing - opening,
        unit,
      ],
      ["bankClosing", t("balances.bankClosing"), closing, unit],
    ] as const
  ).map(([figure, heading, value, of]) => ({
    id: figure,
    source: { tool: BANK_FIGURES_ALIAS, figure },
    display: "tile" as const,
    width: 4,
    heading,
    result: {
      kind: "scalar" as const,
      unit: of,
      current: { value, state: "ready" as const },
      baseline: null,
    },
  }));
}

export const bankAnswers = [
  sampleAnswer(list.GET, (company, { data }) => {
    const { bank } = company.records;
    const matched = bank.lines.filter(({ isMatched }) => isMatched);
    const open = bank.lines.filter(({ isMatched }) => !isMatched);
    const lines = { open, matched, all: bank.lines }[
      data.status ?? "open"
    ].filter((line) =>
      found(data.search, line.counterparty, line.description, line.amount),
    );
    const { rows, at } = pageOf(lines, data);
    const status = {
      accountId: bank.selectedAccountId ?? "",
      accountCode: "",
      accountName: bank.selectedAccountName ?? "",
      currency: bank.selectedCurrency ?? "",
      totalLines: bank.lines.length,
      matchedLines: matched.length,
      unmatchedLines: open.length,
      matchedAmount: total(matched),
      unmatchedAmount: total(open),
      statementNetAmount: total(bank.lines),
      lastBookedDate: bank.lines[0]?.bookedDate ?? null,
    };
    // One statement over all of it, and it agrees with the books.
    const statement = {
      id: `${status.accountId.slice(0, -2)}99`,
      startDate: bank.lines.at(-1)?.bookedDate ?? "",
      endDate: bank.lines[0]?.bookedDate ?? "",
      openingBalance: OPENING_BALANCE.toFixed(2),
      closingBalance: (
        OPENING_BALANCE + Number(status.statementNetAmount)
      ).toFixed(2),
      currency: status.currency,
    };
    return {
      ...bank,
      view: {
        ...bank.view,
        blocks: figuresOf(
          company,
          open.length,
          OPENING_BALANCE,
          Number(statement.closingBalance),
        ),
      },
      canManage: false,
      statementPeriods: [statement],
      statementComparison:
        data.statementId === statement.id
          ? {
              ...statement,
              movement: status.statementNetAmount,
              ledgerOpening: statement.openingBalance,
              ledgerClosing: statement.closingBalance,
              openingDifference: "0.00",
              closingDifference: "0.00",
            }
          : undefined,
      appliedSearch: data.search,
      ...at,
      total: lines.length,
      lines: rows,
      reconciliationStatus: status,
      accountStatuses: [status],
    };
  }),

  sampleAnswer(candidates.GET, (company, { data }) => {
    const line = company.records.bank.lines.find(
      ({ id }) => id === data.lineId,
    );
    return (
      line && {
        statementLine: line,
        matches: [],
        documentCandidates: documentsFor(company.records, line),
        splits: linksOf(company).get(line.id),
        selectedCompanyId: company.companyId,
        matchedJournalLineId: null,
        matchedAt: line.isMatched
          ? (line.matchedAt ?? `${line.bookedDate}T12:00:00.000Z`)
          : null,
        // What was linked before the visitor came stays as it is.
        canMatch: !line.isMatched || linksOf(company).has(line.id),
      }
    );
  }),

  sampleAnswer(split.POST, (company, { data }) => {
    const { bank, invoices, bills } = company.records;
    const line = bank.lines.find(({ id }) => id === data.lineId);
    if (!line || line.isMatched) {
      return undefined;
    }
    const matchedAt = new Date();
    linksOf(company).set(
      line.id,
      data.allocations.map((allocation, index) => ({
        ...allocation,
        id: `${line.id.slice(0, -2)}9${String(index)}`,
        documentNumber:
          invoices.invoices.find(({ id }) => id === allocation.targetId)
            ?.invoiceNumber ??
          bills.bills.find(({ id }) => id === allocation.targetId)?.billNumber,
      })),
    );
    changeLine(company, line.id, {
      isMatched: true,
      matchKind: "split",
      splitCount: data.allocations.length,
      matchedAt: matchedAt.toISOString(),
    });
    for (const { targetType, targetId, amount } of data.allocations) {
      if (targetType === "invoice") {
        settleInvoice(company, targetId, Number(amount), line.bookedDate);
      }
      if (targetType === "bill") {
        settleBill(
          company,
          targetId,
          Math.abs(Number(amount)),
          noon(line.bookedDate),
        );
      }
    }
    // Money of somebody else, or on the invoice of somebody else, is another job.
    if (
      line.id === REST_LINE_ID &&
      data.allocations.some(({ targetId }) =>
        invoices.invoices.some(
          ({ id, customerName }) =>
            id === targetId && customerName === line.counterparty,
        ),
      )
    ) {
      company.finish("payment");
    }
    return {
      selectedAccountId: line.accountId ?? "",
      splitCount: data.allocations.length,
      matchedAt,
    };
  }),

  sampleAnswer(followup.POST, (company, { data }) => {
    const linked = linksOf(company).get(data.lineId);
    if (!linked || data.action !== "release") {
      return undefined;
    }
    linksOf(company).delete(data.lineId);
    if (data.lineId === REST_LINE_ID) {
      company.reopen("payment");
    }
    changeLine(company, data.lineId, {
      isMatched: false,
      matchKind: undefined,
      splitCount: undefined,
      matchedAt: undefined,
    });
    for (const { targetType, targetId, amount } of linked) {
      if (targetType === "invoice") {
        settleInvoice(company, targetId, -Number(amount));
      }
      if (targetType === "bill") {
        settleBill(company, targetId, -Math.abs(Number(amount)));
      }
    }
    return { released: true, billId: null, reversalId: null };
  }),

  sampleAnswer(accounts.GET, ({ companyId, records }, { data }) => {
    const { revenue, expenses } = records.reports;
    const rows = [
      ...revenue.map((row) => ({
        ...row,
        type: AccountType.REVENUE,
        subtype: AccountSubtype.REVENUE_SERVICE,
      })),
      ...expenses.map((row) => ({
        ...row,
        type: AccountType.EXPENSE,
        subtype: AccountSubtype.OPEX,
      })),
    ].filter(({ code, name }) => found(data.search, code, name));
    return {
      total: rows.length,
      accounts: rows.map(({ accountId, code, name, type, subtype }, index) => ({
        id: accountId,
        code,
        name,
        officialName: null,
        type,
        subtype,
        parentId: null,
        isPostable: true,
        isActive: true,
        isSystem: false,
        description: null,
        sortOrder: index,
        companyId,
      })),
    };
  }),
];
