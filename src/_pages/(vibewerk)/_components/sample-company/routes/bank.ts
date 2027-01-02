import accounts from "@/chart-of-accounts/account/list/definition";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import candidates from "@/finance/bank/candidates/definition";
import followup from "@/finance/bank/followup/definition";
import list, { type BankListResponse } from "@/finance/bank/list/definition";
import split from "@/finance/bank/split/definition";
import { InvoiceStatus } from "@/payment/enum";

import type { SampleCompany } from "../company";
import { found, sampleAnswer } from "./answer";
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

/** The open invoices a payment could belong to, the named one first. */
function invoicesFor(
  { records }: SampleCompany,
  line: BankLine,
): NonNullable<typeof candidates.GET.types.ResponseOutput.documentCandidates> {
  const amount = Number(line.amount);
  return records.invoices.invoices
    .filter(({ status }) => amount > 0 && status === InvoiceStatus.OPEN)
    .map((invoice) => ({
      id: invoice.id,
      documentType: "invoice" as const,
      documentNumber: invoice.invoiceNumber ?? "",
      counterpartyName: invoice.customerName ?? "",
      openAmount: invoice.amountDue.toFixed(2),
      currency: invoice.currency,
      reasons: [
        ...(invoice.amountDue === amount ? (["amount"] as const) : []),
        ...(invoice.customerName === line.counterparty
          ? (["counterparty"] as const)
          : []),
        ...(line.description === invoice.invoiceNumber
          ? (["reference"] as const)
          : []),
      ],
    }))
    .toSorted((a, b) => b.reasons.length - a.reasons.length);
}

function withSuggestion(company: SampleCompany, line: BankLine): BankLine {
  const [best] = line.isMatched ? [] : invoicesFor(company, line);
  return best?.reasons?.includes("reference")
    ? {
        ...line,
        suggestion: {
          lineId: line.id,
          transactionId: line.transactionId,
          bookedDate: line.bookedDate,
          amount: line.amount,
          currency: line.currency,
          targetType: "invoice",
          targetId: best.id,
          targetLabel: best.documentNumber,
          matchKind: "exact",
          basis: "reference",
          fee: 0,
          fx: 0,
          applied: false,
          canAccept: false,
        },
      }
    : line;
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

export const bankAnswers = [
  sampleAnswer(list.GET, (company, { data }) => {
    const { bank } = company.records;
    const matched = bank.lines.filter(({ isMatched }) => isMatched);
    const open = bank.lines.filter(({ isMatched }) => !isMatched);
    const lines = { open, matched, all: bank.lines }[data.status ?? "open"]
      .filter((line) =>
        found(data.search, line.counterparty, line.description, line.amount),
      )
      .map((line) => withSuggestion(company, line));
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
      total: lines.length,
      lines,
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
        documentCandidates: invoicesFor(company, line),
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
    const { bank, invoices } = company.records;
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
        documentNumber: invoices.invoices.find(
          ({ id }) => id === allocation.targetId,
        )?.invoiceNumber,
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
        company.finish("payment");
      }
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
