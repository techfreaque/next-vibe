import "server-only";

import { createHash } from "node:crypto";

import { and, count, desc, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { archiveZip } from "@/finance/document-archive/zip";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import { accountNodes, journalEntries } from "../db";
import { JournalEntryStatus } from "../enum";
import { journalSelection } from "../shared/journal-selection";
import type { LedgerTransaction } from "../shared/ledger-write";
import { lockLedgerCompany } from "../shared/ledger-write";
import { fiscalYear } from "../year-end/model";
import {
  assignPartnerNumbers,
  type Collected,
  type CollectedEntry,
  collectPeriod,
  type DatevCompany,
  datevCompany,
  postedSince,
} from "./collect";
import { datevAccounts, datevExports, datevSettings } from "./db";
import type { DatevRequestOutput, DatevResponseOutput } from "./definition";
import { documentPackage } from "./documents";
import type { DatevExportResponseOutput } from "./export/definition";
import {
  accountNameFile,
  bookingFile,
  handoverHeader,
  invoiceFile,
  partnerFile,
  readFiles,
  readMe,
  storedFiles,
} from "./files";
import { type DatevKey, scopedTranslation } from "./i18n";
import { blockers, type DatevFinding, hints } from "./model";
import type { DatevSettingsRequestOutput } from "./settings/definition";

const MAX_DOCUMENT_BYTES = 60 * 1024 * 1024;
const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

interface Range {
  from: string;
  to: string;
  /** First day of the business year both days lie in. */
  yearStart: string;
}

function refuse(
  message: DatevKey,
  errorType: Parameters<typeof fail>[0]["errorType"],
  locale: CountryLanguage,
  values?: Record<string, string>,
): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({ message: t(message, values), errorType });
}

/** Null unless both days lie in one business year, as the file requires. */
function periodRange(from: Date, to: Date, firstMonth: number): Range | null {
  if (to < from) {
    return null;
  }
  const calendarYear = from.getUTCFullYear();
  const year = fiscalYear(
    from.getUTCMonth() + 1 < firstMonth ? calendarYear - 1 : calendarYear,
    firstMonth,
  );
  return to < year.next
    ? { from: isoDay(from), to: isoDay(to), yearStart: isoDay(year.from) }
    : null;
}

/** Invoices booked in the period; their payments do not bring the PDF again. */
function invoiceIds(entries: readonly CollectedEntry[]): string[] {
  return [
    ...new Set(
      entries
        .filter(
          ({ record, documentOfEntry }) =>
            documentOfEntry && record.kind === "invoice",
        )
        .map(({ record }) => record.id),
    ),
  ];
}

async function findings(
  tx: Pick<LedgerTransaction, "select" | "selectDistinct">,
  company: DatevCompany,
  range: Range,
  collected: Collected,
  billsWithoutFile: number,
): Promise<DatevFinding[]> {
  const [drafts] = await tx
    .select({ count: count() })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.companyId, company.id),
        eq(journalEntries.status, JournalEntryStatus.DRAFT),
        journalSelection({ dateFrom: range.from, dateTo: range.to }),
      ),
    );
  const bills = await tx
    .select({ day: paymentBills.billDate })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, company.id),
        inArray(paymentBills.status, [BillStatus.DRAFT, BillStatus.RECEIVED]),
      ),
    );
  const invoices = await tx
    .select({ day: paymentInvoices.invoiceDate })
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.companyId, company.id),
        eq(paymentInvoices.status, InvoiceStatus.DRAFT),
      ),
    );
  const inRange = (day: string): boolean =>
    day >= range.from && day <= range.to;
  const [last] = await tx
    .select({ createdAt: datevExports.createdAt })
    .from(datevExports)
    .where(
      and(
        eq(datevExports.companyId, company.id),
        eq(datevExports.dateFrom, range.from),
        eq(datevExports.dateTo, range.to),
      ),
    )
    .orderBy(desc(datevExports.createdAt))
    .limit(1);
  const counts: Record<DatevFinding["kind"], number> = {
    missingNumbers:
      (company.consultantNumber === null ? 1 : 0) +
      (company.clientNumber === null ? 1 : 0),
    missingAccounts: collected.accounts.filter(
      ({ datevAccount, personal }) => !datevAccount && !personal,
    ).length,
    missingEuro: collected.withoutEuro,
    missingEntries:
      collected.entries.length + collected.withoutEuro === 0 &&
      !collected.tooMany
        ? 1
        : 0,
    missingTooMany: collected.tooMany ? 1 : 0,
    draftEntries: drafts?.count ?? 0,
    openBills: bills.filter(({ day }) => inRange(isoDay(day))).length,
    draftInvoices: invoices.filter(({ day }) => inRange(day)).length,
    billsWithoutFile,
    withoutPartner: collected.withoutPartner,
    separateTax: collected.entries.filter(({ separateTax }) => separateTax)
      .length,
    rounding: collected.roundingCents,
    postedSince: last
      ? await postedSince(tx, company.id, range, last.createdAt)
      : 0,
  };
  return [...blockers, ...hints].flatMap((kind) =>
    counts[kind] > 0
      ? [
          {
            kind,
            count: counts[kind],
            blocking: blockers.some((blocker) => blocker === kind),
          },
        ]
      : [],
  );
}

export class DatevRepository {
  private static async access(
    userId: string,
    companyId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ErrorResponseType | null> {
    const allowed = await CompanyAuthRepository.requireMember(
      userId,
      companyId,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    return allowed.success ? null : allowed;
  }

  static async overview(
    data: DatevRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DatevResponseOutput>> {
    try {
      const refused = await DatevRepository.access(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (refused) {
        return refused;
      }
      const [named] = await db
        .select({
          name: companies.name,
          firstMonth: companies.fiscalYearStart,
        })
        .from(companies)
        .where(eq(companies.id, data.companyId));
      if (!named) {
        return refuse("errorNotFound", ErrorResponseTypes.NOT_FOUND, locale);
      }
      const range = periodRange(
        data.dateFrom,
        data.dateTo,
        named.firstMonth ?? 1,
      );
      if (!range) {
        return refuse(
          "invalidRange",
          ErrorResponseTypes.VALIDATION_ERROR,
          locale,
        );
      }
      const company = await datevCompany(db, data.companyId);
      if (!company) {
        return success({
          companyName: named.name,
          fromOut: range.from,
          toOut: range.to,
          supported: false,
          settings: {
            consultantNumber: null,
            clientNumber: null,
            accountLength: 4,
          },
          findings: [],
          accounts: [],
          bookingCount: 0,
          partnerCount: 0,
          documentCount: 0,
          handovers: [],
        });
      }
      const collected = await collectPeriod(db, company, range);
      const files = await storedFiles(
        db,
        company.id,
        collected.entries.filter(({ documentOfEntry }) => documentOfEntry),
      );
      const withFile = new Set(files.map(({ id }) => id));
      const bills = new Set(
        collected.entries
          .filter(
            ({ record, documentOfEntry }) =>
              documentOfEntry && record.kind === "bill",
          )
          .map(({ record }) => record.id),
      );
      const handovers = await db
        .select({
          id: datevExports.id,
          dateFrom: datevExports.dateFrom,
          dateTo: datevExports.dateTo,
          filename: datevExports.filename,
          bookingCount: datevExports.bookingCount,
          documentCount: datevExports.documentCount,
          createdAt: datevExports.createdAt,
        })
        .from(datevExports)
        .where(eq(datevExports.companyId, company.id))
        .orderBy(desc(datevExports.createdAt))
        .limit(12);
      return success({
        companyName: company.name,
        fromOut: range.from,
        toOut: range.to,
        supported: true,
        settings: {
          consultantNumber: company.consultantNumber,
          clientNumber: company.clientNumber,
          accountLength: company.accountLength,
        },
        findings: await findings(
          db,
          company,
          range,
          collected,
          [...bills].filter((id) => !withFile.has(id)).length,
        ),
        // Of the first chart also the accounts filled in, so they can be changed.
        accounts: collected.accounts
          .filter(
            ({ datevAccount, personal }) =>
              !personal && (!datevAccount || company.chart.first),
          )
          .map(({ id, code, name, datevAccount }) => ({
            id,
            code,
            name,
            datevAccount,
          })),
        bookingCount: collected.entries.reduce(
          (sum, { rows }) => sum + rows.length,
          0,
        ),
        partnerCount: collected.partners.length,
        documentCount:
          withFile.size +
          invoiceIds(collected.entries).filter((id) => !withFile.has(id))
            .length,
        handovers: handovers.map((row) => ({
          ...row,
          createdAt: row.createdAt.toISOString(),
        })),
      });
    } catch (error) {
      logger.error("DATEV handover could not be prepared", parseError(error));
      return refuse("errorServer", ErrorResponseTypes.INTERNAL_ERROR, locale);
    }
  }

  static async exportPeriod(
    data: Pick<DatevRequestOutput, "companyId" | "dateFrom" | "dateTo">,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DatevExportResponseOutput>> {
    try {
      const refused = await DatevRepository.access(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (refused) {
        return refused;
      }
      const company = await datevCompany(db, data.companyId);
      if (!company) {
        return refuse(
          "unsupported",
          ErrorResponseTypes.VALIDATION_ERROR,
          locale,
        );
      }
      const range = periodRange(
        data.dateFrom,
        data.dateTo,
        company.yearStartMonth,
      );
      if (!range) {
        return refuse(
          "invalidRange",
          ErrorResponseTypes.VALIDATION_ERROR,
          locale,
        );
      }
      const { consultantNumber, clientNumber } = company;
      const first = await collectPeriod(db, company, range);
      if (
        consultantNumber === null ||
        clientNumber === null ||
        (await findings(db, company, range, first, 0)).some(
          ({ blocking }) => blocking,
        )
      ) {
        return refuse("blocked", ErrorResponseTypes.CONFLICT, locale);
      }
      const numbered = await db.transaction(async (tx) => {
        await lockLedgerCompany(tx, company.id);
        const current = await collectPeriod(tx, company, range);
        return assignPartnerNumbers(tx, company.id, current.partners);
      });
      if (numbered === "full") {
        return refuse("numbersFull", ErrorResponseTypes.CONFLICT, locale);
      }
      const collected = await collectPeriod(db, company, range);
      const own = collected.entries.filter(
        ({ documentOfEntry }) => documentOfEntry,
      );
      const stored = await storedFiles(db, company.id, own);
      if (
        stored.reduce((sum, { length }) => sum + length, 0) > MAX_DOCUMENT_BYTES
      ) {
        return refuse("tooLarge", ErrorResponseTypes.VALIDATION_ERROR, locale);
      }
      const documents = await readFiles(db, stored);
      for (const id of invoiceIds(collected.entries)) {
        const pdf = await invoiceFile(id, userId, locale, logger);
        if (!pdf) {
          const entry = own.find(({ record }) => record.id === id);
          return refuse("documentFailed", ErrorResponseTypes.CONFLICT, locale, {
            number: entry?.documentNumber ?? id,
          });
        }
        documents.push(pdf);
      }
      if (
        documents.reduce((sum, { bytes }) => sum + bytes.length, 0) >
        MAX_DOCUMENT_BYTES
      ) {
        return refuse("tooLarge", ErrorResponseTypes.VALIDATION_ERROR, locale);
      }

      const createdAt = new Date();
      const header = handoverHeader(
        { ...company, consultantNumber, clientNumber },
        range.yearStart,
        createdAt,
      );
      const linked = new Set(documents.map(({ id }) => id));
      const zip = archiveZip([
        {
          path: "EXTF_Buchungsstapel.csv",
          bytes: bookingFile(
            {
              ...header,
              batch: {
                from: range.from,
                to: range.to,
                name: `Buchungen ${range.from.slice(0, 7)}`,
              },
            },
            collected.entries,
            linked,
          ),
        },
        {
          path: "EXTF_Debitoren_Kreditoren.csv",
          bytes: await partnerFile(db, header, collected.partners),
        },
        {
          path: "EXTF_Kontenbeschriftungen.csv",
          bytes: accountNameFile(header, collected.accounts),
        },
        ...(documents.length > 0
          ? [
              {
                path: "Belege.zip",
                bytes: documentPackage(documents, createdAt),
              },
            ]
          : []),
        {
          path: "LIESMICH.txt",
          // With a byte order mark, so every editor shows the umlauts.
          bytes: Buffer.from(
            `\uFEFF${readMe(company.name, range.from, range.to)}`,
            "utf8",
          ),
        },
      ]);
      const filename = `DATEV_${range.from}_${range.to}.zip`;
      const bookingCount = collected.entries.reduce(
        (sum, { rows }) => sum + rows.length,
        0,
      );
      await db.insert(datevExports).values({
        companyId: company.id,
        dateFrom: range.from,
        dateTo: range.to,
        filename,
        sha256: createHash("sha256").update(zip).digest("hex"),
        bookingCount,
        documentCount: linked.size,
        createdByUserId: userId,
        createdAt,
      });
      return success({
        filename,
        bookingCount,
        partnerCount: collected.partners.length,
        documentCount: linked.size,
        contents: zip.toString("base64"),
      });
    } catch (error) {
      logger.error("DATEV export failed", parseError(error));
      return refuse("errorServer", ErrorResponseTypes.INTERNAL_ERROR, locale);
    }
  }

  static async saveSettings(
    data: DatevSettingsRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<{ saved: boolean }>> {
    const wrong = data.accounts?.find(
      ({ datevAccount }) => !/^(?!0000)\d{4}$/u.test(datevAccount),
    );
    if (wrong) {
      return refuse(
        "wrongAccount",
        ErrorResponseTypes.VALIDATION_ERROR,
        locale,
        {
          account: wrong.datevAccount || "-",
        },
      );
    }
    try {
      const refused = await DatevRepository.access(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (refused) {
        return refused;
      }
      return await db.transaction(async (tx) => {
        const updatedAt = new Date();
        const numbers = {
          ...(data.consultantNumber === undefined
            ? {}
            : { consultantNumber: data.consultantNumber }),
          ...(data.clientNumber === undefined
            ? {}
            : { clientNumber: data.clientNumber }),
          ...(data.accountLength === undefined
            ? {}
            : { accountLength: data.accountLength }),
          updatedByUserId: userId,
          updatedAt,
        };
        await tx
          .insert(datevSettings)
          .values({ companyId: data.companyId, ...numbers })
          .onConflictDoUpdate({
            target: datevSettings.companyId,
            set: numbers,
          });
        const wanted = data.accounts ?? [];
        const owned =
          wanted.length === 0
            ? []
            : await tx
                .select({ id: accountNodes.id })
                .from(accountNodes)
                .where(
                  and(
                    eq(accountNodes.companyId, data.companyId),
                    inArray(
                      accountNodes.id,
                      wanted.map(({ accountId }) => accountId),
                    ),
                  ),
                );
        const ownedIds = new Set(owned.map(({ id }) => id));
        for (const { accountId, datevAccount } of wanted) {
          if (ownedIds.has(accountId)) {
            await tx
              .insert(datevAccounts)
              .values({
                accountId,
                companyId: data.companyId,
                datevAccount,
                updatedAt,
              })
              .onConflictDoUpdate({
                target: datevAccounts.accountId,
                set: { datevAccount, updatedAt },
              });
          }
        }
        return success({ saved: true });
      });
    } catch (error) {
      logger.error("DATEV settings could not be saved", parseError(error));
      return refuse("errorServer", ErrorResponseTypes.INTERNAL_ERROR, locale);
    }
  }
}
