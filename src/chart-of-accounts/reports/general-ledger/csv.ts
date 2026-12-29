import { encodeJournalCsv } from "../journal-export/csv";
import {
  formatCsvAmount,
  type ReportCsvResult,
  slugifyReportCompany,
} from "../report-csv";

interface CsvCell {
  value: string;
  numeric?: boolean;
}

/** One row per posting plus an opening and a closing row per account. */
export function buildGeneralLedgerCsv(params: {
  companyName?: string | null;
  fromDate: string;
  toDate: string;
  currency: string;
  page?: number;
  headers: {
    company: string;
    currency: string;
    code: string;
    account: string;
    date: string;
    entry: string;
    source: string;
    partner: string;
    description: string;
    debit: string;
    credit: string;
    balance: string;
  };
  openingLabel: string;
  closingLabel: string;
  sourceLabel: (sourceType: string) => string;
  accounts: readonly {
    code: string;
    name: string;
    openingBalance: number;
    debitTotal: number;
    creditTotal: number;
    closingBalance: number;
    lines: readonly {
      date: string;
      entryNumber: string;
      sourceType: string;
      partner: string | null;
      description: string | null;
      debit: number;
      credit: number;
      runningBalance: number;
    }[];
  }[];
}): ReportCsvResult | null {
  const company = params.companyName ?? "";
  const row = (
    code: string,
    account: string,
    cells: {
      date: string;
      entry?: string;
      source?: string;
      partner?: string | null;
      description?: string | null;
      debit?: number;
      credit?: number;
      balance: number;
    },
  ): CsvCell[] => [
    { value: company },
    { value: params.currency },
    { value: code },
    { value: account },
    { value: cells.date },
    { value: cells.entry ?? "" },
    { value: cells.source ?? "" },
    { value: cells.partner ?? "" },
    { value: cells.description ?? "" },
    {
      value: cells.debit === undefined ? "" : formatCsvAmount(cells.debit),
      numeric: cells.debit !== undefined,
    },
    {
      value: cells.credit === undefined ? "" : formatCsvAmount(cells.credit),
      numeric: cells.credit !== undefined,
    },
    { value: formatCsvAmount(cells.balance), numeric: true },
  ];
  const rows: CsvCell[][] = params.accounts.flatMap((account) => [
    row(account.code, account.name, {
      date: params.fromDate,
      description: params.openingLabel,
      balance: account.openingBalance,
    }),
    ...account.lines.map((line) =>
      row(account.code, account.name, {
        date: line.date,
        entry: line.entryNumber,
        source: params.sourceLabel(line.sourceType),
        partner: line.partner,
        description: line.description,
        debit: line.debit,
        credit: line.credit,
        balance: line.runningBalance,
      }),
    ),
    row(account.code, account.name, {
      date: params.toDate,
      description: params.closingLabel,
      debit: account.debitTotal,
      credit: account.creditTotal,
      balance: account.closingBalance,
    }),
  ]);
  const content = encodeJournalCsv(
    [
      params.headers.company,
      params.headers.currency,
      params.headers.code,
      params.headers.account,
      params.headers.date,
      params.headers.entry,
      params.headers.source,
      params.headers.partner,
      params.headers.description,
      params.headers.debit,
      params.headers.credit,
      params.headers.balance,
    ],
    rows,
  );
  if (!content) {
    return null;
  }
  const currency =
    params.currency
      .trim()
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/gu, "") || "cur";
  return {
    filename: `general-ledger-${slugifyReportCompany(params.companyName)}-${currency}-${params.fromDate}-to-${params.toDate}${params.page ? `-page-${params.page}` : ""}.csv`,
    content,
  };
}
