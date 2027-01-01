import "server-only";

import { createHash } from "node:crypto";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
} from "../../enum";
import type { LedgerTransaction } from "../../shared/ledger-write";
import {
  findOpenPeriod,
  ledgerTransaction,
  lockLedgerCompany,
  nextJournalEntryNumber,
} from "../../shared/ledger-write";
import { ensureTemplateAccount } from "../../shared/template-account";
import { datevPosting } from "../../templates/datev";
import { TEMPLATE_NODES } from "../../templates/nodes";
import { accountFunction, datevAccountOf } from "../accounts";
import { type DatevCompany, datevCompany } from "../collect";
import { datevAccounts, datevImports } from "../db";
import { readExtf } from "../extf";
import { refuse, refuseAccess } from "../shared";
import type {
  DatevImportRequestOutput,
  DatevImportResponseOutput,
} from "./definition";
import type { ImportIssue } from "./model";
import { MAX_IMPORT_ROWS, SHOWN_ROWS } from "./model";
import {
  type BookedAccount,
  type BookingTax,
  bookingTax,
  incomingAccount,
  type IncomingFile,
  type IncomingRow,
  readIncoming,
} from "./rows";

const BOOKING_CATEGORY = 21;
const LINES_PER_INSERT = 1000;

interface LedgerAccount extends BookedAccount {
  /** Undefined until the account of the chart is added to the books. */
  id?: string;
  code: string;
  name: string;
}

interface Line {
  account: LedgerAccount;
  debit: boolean;
  cents: number;
}

const isResult = (type: string): boolean =>
  type === AccountType.REVENUE || type === AccountType.EXPENSE;

/** Finds the company's account for a number in the file. */
async function accountFinder(
  tx: Pick<LedgerTransaction, "select">,
  company: DatevCompany,
  length: number,
): Promise<{
  find: (number: string) => LedgerAccount | null;
  tax: (tax: BookingTax) => { account: LedgerAccount; debit: boolean }[] | null;
}> {
  const { key, first } = company.chart;
  const own = await tx
    .select({
      id: accountNodes.id,
      code: accountNodes.code,
      name: accountNodes.name,
      type: accountNodes.type,
      subtype: accountNodes.subtype,
      templateNodeId: accountNodes.templateNodeId,
      entered: datevAccounts.datevAccount,
    })
    .from(accountNodes)
    .leftJoin(datevAccounts, eq(datevAccounts.accountId, accountNodes.id))
    .where(
      and(
        eq(accountNodes.companyId, company.id),
        eq(accountNodes.isActive, true),
        eq(accountNodes.isPostable, true),
      ),
    )
    .orderBy(accountNodes.code);
  const byNumber = new Map<string, LedgerAccount>();
  const bySubtype = new Map<string, LedgerAccount>();
  for (const row of own) {
    const number =
      datevAccountOf(
        {
          code: row.code,
          own: row.entered,
          fromTemplate: row.templateNodeId !== null,
        },
        company.chart,
      ) ?? row.code;
    const account: LedgerAccount = {
      id: row.id,
      code: row.code,
      name: row.name,
      personal: false,
      result: isResult(row.type),
      automatic: accountFunction(key, number).automatic,
    };
    if (!byNumber.has(number)) {
      byNumber.set(number, account);
    }
    if (!bySubtype.has(row.subtype)) {
      bySubtype.set(row.subtype, account);
    }
  }
  const ledger = (code: string): LedgerAccount | null => {
    const known = byNumber.get(code);
    if (known || first) {
      return known ?? null;
    }
    const node = TEMPLATE_NODES[key].find(
      (entry) => entry.code === code && entry.isPostable,
    );
    if (!node) {
      return null;
    }
    const account: LedgerAccount = {
      code: node.code,
      name: node.name,
      personal: false,
      result: isResult(node.type),
      automatic: accountFunction(key, code).automatic,
    };
    byNumber.set(code, account);
    return account;
  };
  const person = (subtype: string): LedgerAccount | null => {
    const account = bySubtype.get(subtype);
    return account ? { ...account, personal: true } : null;
  };
  /** The first German chart collects the tax on one account per direction. */
  const taxAccount = (
    code: string | null | undefined,
    subtype: string,
  ): LedgerAccount | null =>
    (code ? ledger(code) : null) ??
    (first ? (bySubtype.get(subtype) ?? null) : null);
  return {
    find: (number) => {
      const target = incomingAccount(number, length);
      return target.kind === "ledger"
        ? ledger(target.code)
        : person(
            target.kind === "customer"
              ? AccountSubtype.ACCOUNTS_RECEIVABLE
              : AccountSubtype.ACCOUNTS_PAYABLE,
          );
    },
    tax: ({ side, rate, reverseCharge }) => {
      const { sales, purchases, reverseChargeTax, reverseChargeInputTax } =
        datevPosting[key];
      const owed = taxAccount(
        reverseCharge
          ? reverseChargeTax
          : sales.find((entry) => entry.rate === rate)?.tax,
        AccountSubtype.VAT_PAYABLE,
      );
      const deducted = taxAccount(
        reverseCharge
          ? reverseChargeInputTax
          : purchases.find((entry) => entry.rate === rate)?.tax,
        AccountSubtype.VAT_RECEIVABLE,
      );
      if (reverseCharge) {
        // The chart knows the two accounts for the general rate only.
        return owed && deducted && rate === 0.19
          ? [
              { account: deducted, debit: true },
              { account: owed, debit: false },
            ]
          : null;
      }
      const account = side === "sales" ? owed : deducted;
      return account ? [{ account, debit: side === "purchases" }] : null;
    },
  };
}

interface PreparedRow {
  row: IncomingRow;
  lines: Line[];
  debit: LedgerAccount;
  credit: LedgerAccount;
  taxCents: number;
}

interface Prepared {
  file: IncomingFile;
  bookings: PreparedRow[];
  knownCount: number;
  issues: ImportIssue[];
  periods: Map<string, string>;
}

const issue = (
  kind: ImportIssue["kind"],
  values: readonly (string | number)[],
): ImportIssue[] => {
  const unique = [...new Set(values.map(String))];
  return unique.length > 0
    ? [{ kind, values: unique.slice(0, 20), count: unique.length }]
    : [];
};

/** The row as debit and credit lines; net and tax apart. */
function rowLines(
  row: IncomingRow,
  account: LedgerAccount,
  contra: LedgerAccount,
  taxAccounts: (
    tax: BookingTax,
  ) => ReturnType<Awaited<ReturnType<typeof accountFinder>>["tax"]>,
): PreparedRow | null {
  const tax = bookingTax(row, account, contra);
  if (tax === "unknown") {
    return null;
  }
  const debit = row.side === "S";
  const prepared = {
    row,
    debit: debit ? account : contra,
    credit: debit ? contra : account,
    taxCents: tax?.cents ?? 0,
  };
  const gross: Line[] = [
    { account, debit, cents: row.cents },
    { account: contra, debit: !debit, cents: row.cents },
  ];
  if (!tax || tax.cents === 0) {
    return { ...prepared, lines: gross };
  }
  const booked = taxAccounts(tax);
  if (!booked) {
    return null;
  }
  const baseDebit = tax.base === "account" ? debit : !debit;
  if (tax.reverseCharge) {
    // A correction turns both tax lines round.
    return {
      ...prepared,
      lines: [
        ...gross,
        ...booked.map((line) => ({
          account: line.account,
          debit: baseDebit ? line.debit : !line.debit,
          cents: tax.cents,
        })),
      ],
    };
  }
  return {
    ...prepared,
    lines: [
      ...gross.map((line, index) =>
        (tax.base === "account") === (index === 0)
          ? { ...line, cents: line.cents - tax.cents }
          : line,
      ),
      ...booked.map(({ account: taxed }) => ({
        account: taxed,
        debit: baseDebit,
        cents: tax.cents,
      })),
    ].filter(({ cents }) => cents > 0),
  };
}

async function prepare(
  tx: LedgerTransaction,
  company: DatevCompany,
  file: IncomingFile,
  sha256: string,
): Promise<Prepared> {
  const numbers = file.rows.flatMap(({ entryNumber }) =>
    entryNumber ? [entryNumber] : [],
  );
  const known = new Set(
    numbers.length === 0
      ? []
      : (
          await tx
            .select({ number: journalEntries.entryNumber })
            .from(journalEntries)
            .where(
              and(
                eq(journalEntries.companyId, company.id),
                inArray(journalEntries.entryNumber, [...new Set(numbers)]),
              ),
            )
        ).map(({ number }) => number),
  );
  const rows = file.rows.filter(
    ({ entryNumber }) => !entryNumber || !known.has(entryNumber),
  );
  const [imported] = await tx
    .select({ id: datevImports.id })
    .from(datevImports)
    .where(
      and(
        eq(datevImports.companyId, company.id),
        eq(datevImports.sha256, sha256),
      ),
    );
  const { find, tax } = await accountFinder(tx, company, file.accountLength);
  const missing: string[] = [];
  const unknownKeys: string[] = [];
  const bookings: PreparedRow[] = [];
  for (const row of rows) {
    const [account, contra] = [find(row.account), find(row.contra)];
    if (!account) {
      missing.push(row.account);
    }
    if (!contra) {
      missing.push(row.contra);
    }
    if (account && contra) {
      const prepared = rowLines(row, account, contra, tax);
      if (prepared) {
        bookings.push(prepared);
      } else {
        unknownKeys.push(`${row.line} (${row.key || "-"})`);
      }
    }
  }
  const periods = new Map<string, string>();
  const closed: string[] = [];
  for (const day of new Set(rows.map((row) => row.day))) {
    const period = await findOpenPeriod(
      tx,
      company.id,
      new Date(`${day}T00:00:00.000Z`),
    );
    if (period) {
      periods.set(day, period.id);
    } else {
      closed.push(day);
    }
  }
  const otherClient =
    (company.consultantNumber !== null &&
      company.consultantNumber !== file.consultantNumber) ||
    (company.clientNumber !== null &&
      company.clientNumber !== file.clientNumber);
  const chart = company.chart.key === "DE_SKR04" ? "04" : "03";
  return {
    file,
    bookings,
    knownCount: file.rows.length - rows.length,
    periods,
    issues: [
      ...issue(
        "issueClient",
        otherClient ? [`${file.consultantNumber} / ${file.clientNumber}`] : [],
      ),
      ...issue(
        "issueChart",
        file.chart && file.chart !== chart ? [`SKR${file.chart}`] : [],
      ),
      ...issue("issueImported", imported ? [imported.id] : []),
      ...issue("issueUnreadable", file.unreadable),
      ...issue("issueEuro", file.withoutEuro),
      ...issue("issueAccounts", missing.toSorted()),
      ...issue("issueKeys", unknownKeys),
      ...issue("issuePeriod", closed.toSorted()),
    ],
  };
}

const label = ({ code, name }: LedgerAccount): string => `${code} ${name}`;

function summary(
  { file, bookings, knownCount, issues }: Prepared,
  entered: boolean,
): DatevImportResponseOutput {
  return {
    entered,
    fromOut: file.from,
    toOut: file.to,
    bookingCount: bookings.length,
    knownCount,
    newAccounts: [
      ...new Set(
        bookings.flatMap(({ lines }) =>
          lines.flatMap(({ account }) => (account.id ? [] : [label(account)])),
        ),
      ),
    ].toSorted(),
    issues,
    rows: bookings
      .slice(0, SHOWN_ROWS)
      .map(({ row, debit, credit, taxCents }) => ({
        line: row.line,
        day: row.day,
        text: row.text,
        documentNumber: row.documentNumber,
        debit: label(debit),
        credit: label(credit),
        amount: row.cents / 100,
        tax: taxCents / 100,
      })),
  };
}

/** Writes each row as a posted entry. The caller holds the company lock. */
async function enter(
  tx: LedgerTransaction,
  company: DatevCompany,
  { file, bookings, periods }: Prepared,
  filename: string,
  sha256: string,
  userId: string,
): Promise<boolean> {
  const added = new Map<string, string>();
  const accountId = async (account: LedgerAccount): Promise<string | null> => {
    const known = account.id ?? added.get(account.code);
    if (known) {
      return known;
    }
    const id = await ensureTemplateAccount(
      tx,
      company.id,
      company.chart.key,
      account.code,
    );
    if (id) {
      added.set(account.code, id);
    }
    return id;
  };
  const next = new Map<string, number>();
  const entryNumber = async (day: string): Promise<string> => {
    const year = day.slice(0, 4);
    const prefix = `JE-${year}-`;
    const number =
      next.get(year) ??
      Number(
        (
          await nextJournalEntryNumber(
            tx,
            company.id,
            new Date(`${day}T00:00:00.000Z`),
          )
        ).slice(prefix.length),
      );
    next.set(year, number + 1);
    return `${prefix}${String(number).padStart(4, "0")}`;
  };
  const postedAt = new Date();
  const lines: (typeof journalEntryLines.$inferInsert)[] = [];
  for (const { row, lines: rowEntries } of bookings) {
    const periodId = periods.get(row.day);
    if (!periodId) {
      return false;
    }
    const [entry] = await tx
      .insert(journalEntries)
      .values({
        companyId: company.id,
        periodId,
        entryNumber: await entryNumber(row.day),
        date: new Date(`${row.day}T00:00:00.000Z`),
        description: row.text || row.documentNumber || filename,
        memo: ["DATEV", filename, row.documentNumber]
          .filter(Boolean)
          .join(" · "),
        status: JournalEntryStatus.POSTED,
        postedAt,
        postedByUserId: userId,
      })
      .returning({ id: journalEntries.id });
    if (!entry) {
      return false;
    }
    for (const [sortOrder, line] of rowEntries.entries()) {
      const id = await accountId(line.account);
      if (!id) {
        return false;
      }
      lines.push({
        journalEntryId: entry.id,
        accountId: id,
        type: line.debit ? LineType.DEBIT : LineType.CREDIT,
        amount: line.cents / 100,
        currency: "EUR",
        functionalAmount: line.cents / 100,
        functionalCurrency: "EUR",
        exchangeRate: 1,
        sortOrder,
      });
    }
  }
  for (let start = 0; start < lines.length; start += LINES_PER_INSERT) {
    await tx
      .insert(journalEntryLines)
      .values(lines.slice(start, start + LINES_PER_INSERT));
  }
  await tx.insert(datevImports).values({
    companyId: company.id,
    filename,
    sha256,
    dateFrom: file.from,
    dateTo: file.to,
    bookingCount: bookings.length,
    createdByUserId: userId,
  });
  return true;
}

export class DatevImportRepository {
  static async importFile(
    data: DatevImportRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DatevImportResponseOutput>> {
    try {
      const refused = await refuseAccess(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (refused) {
        return refused;
      }
      const bytes = Buffer.from(data.file, "base64");
      const read = readExtf(bytes);
      if (!read) {
        return refuse(
          "importNotDatev",
          ErrorResponseTypes.VALIDATION_ERROR,
          locale,
        );
      }
      const file = read.category === BOOKING_CATEGORY && readIncoming(read);
      if (!file) {
        return refuse(
          "importOtherKind",
          ErrorResponseTypes.VALIDATION_ERROR,
          locale,
          { kind: read.header[3] ?? "" },
        );
      }
      if (read.rows.length > MAX_IMPORT_ROWS) {
        return refuse(
          "importTooMany",
          ErrorResponseTypes.VALIDATION_ERROR,
          locale,
          { max: String(MAX_IMPORT_ROWS) },
        );
      }
      const sha256 = createHash("sha256").update(bytes).digest("hex");
      return await ledgerTransaction(async (tx) => {
        await lockLedgerCompany(tx, data.companyId);
        const company = await datevCompany(tx, data.companyId);
        if (!company || company.currency !== "EUR") {
          return refuse(
            "unsupported",
            ErrorResponseTypes.VALIDATION_ERROR,
            locale,
          );
        }
        const prepared = await prepare(tx, company, file, sha256);
        if (!data.enter) {
          return success(summary(prepared, false));
        }
        if (prepared.issues.length > 0 || prepared.bookings.length === 0) {
          return refuse("importBlocked", ErrorResponseTypes.CONFLICT, locale);
        }
        // Read first: entering the rows gives new accounts their ids.
        const result = summary(prepared, true);
        return (await enter(
          tx,
          company,
          prepared,
          data.filename,
          sha256,
          userId,
        ))
          ? success(result)
          : refuse("errorServer", ErrorResponseTypes.INTERNAL_ERROR, locale);
      });
    } catch (error) {
      logger.error("DATEV import failed", parseError(error));
      return refuse("errorServer", ErrorResponseTypes.INTERNAL_ERROR, locale);
    }
  }
}
