/** The files of a handover: three in the DATEV format and the documents. */

import "server-only";

import { and, eq, inArray, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";

import { contactPartners } from "@/contacts/db";
import { PartnerKind } from "@/contacts/enum";
import { recordAttachments } from "@/documents/db";
import { AttachmentRecordType } from "@/documents/enum";
import { accountingOriginals } from "@/finance/document-archive/db";

import type { LedgerTransaction } from "../shared/ledger-write";
import { plainNumber } from "./accounts";
import type {
  Collected,
  CollectedEntry,
  DatevCompany,
  PartnerSide,
} from "./collect";
import { DIVERSE } from "./collect";
import { ACCOUNT_NAMES, BOOKINGS, PARTNERS } from "./columns";
import { isPackageFile, type PackageFile } from "./documents";
import {
  extfAmount,
  extfDocumentNumber,
  type ExtfHeader,
  type ExtfRecord,
  extfText,
  writeExtf,
} from "./extf";

type Reader = Pick<LedgerTransaction, "select">;

/** Longer account numbers keep the meaning and add zeros: 8400 = 84000. */
export const withLength = (account: string, length: number): string =>
  plainNumber(account + "0".repeat(Math.max(0, length - 4)));

/** Sales whose buyer is named with the VAT number in the summary return. */
const EU_SALES = new Set(["8125", "8130", "8336", "4125", "4130", "4336"]);

/** Starts with the country; Greece (EL) and Northern Ireland (XI) have their own. */
const compactVatNumber = (vatNumber: string): string =>
  vatNumber
    .replaceAll(/[^A-Za-z0-9+*]/gu, "")
    .toUpperCase()
    .slice(0, 15);

function bookingRecords(
  entry: CollectedEntry,
  length: number,
  linked: ReadonlySet<string>,
): ExtfRecord[] {
  const [, month, day] = entry.day.split("-");
  return entry.rows
    .filter(({ cents }) => cents > 0)
    .map((row) => {
      const record = new Map([
        [1, extfAmount(row.cents)],
        [2, row.side],
        [7, withLength(row.account, length)],
        [8, withLength(row.contra, length)],
        [9, row.key],
        [10, `${day}${month}`],
        [11, extfDocumentNumber(entry.documentNumber)],
        [14, extfText(entry.text, 60)],
        // Shown in DATEV as additional information of the booking.
        [48, "Buchungsnummer"],
        [49, extfText(entry.number, 210)],
        [114, "0"],
      ]);
      if (linked.has(entry.record.id)) {
        record.set(20, `BEDI "${entry.record.id}"`);
      }
      if (row.costCentre) {
        record.set(
          37,
          row.costCentre.replaceAll(/[^\w ]+/gu, " ").slice(0, 36),
        );
      }
      if (EU_SALES.has(row.account) && entry.vatNumber) {
        record.set(40, compactVatNumber(entry.vatNumber));
      }
      return record;
    });
}

export function bookingFile(
  header: ExtfHeader,
  entries: readonly CollectedEntry[],
  linked: ReadonlySet<string>,
): Buffer {
  return writeExtf(
    BOOKINGS,
    header,
    entries.flatMap((entry) =>
      bookingRecords(entry, header.accountLength, linked),
    ),
  );
}

export async function partnerFile(
  tx: Reader,
  header: ExtfHeader,
  partners: Collected["partners"],
): Promise<Buffer> {
  const ids = [...new Set(partners.map(({ partnerId }) => partnerId))];
  const rows =
    ids.length === 0
      ? []
      : await tx
          .select({
            id: contactPartners.id,
            kind: contactPartners.kind,
            name: contactPartners.name,
            firstName: contactPartners.firstName,
            lastName: contactPartners.lastName,
            code: contactPartners.code,
            vatNumber: contactPartners.vatNumber,
            street: contactPartners.addressLine1,
            addition: contactPartners.addressLine2,
            postalCode: contactPartners.postalCode,
            city: contactPartners.city,
            country: contactPartners.country,
            phone: contactPartners.phone,
            email: contactPartners.email,
            iban: contactPartners.iban,
            bic: contactPartners.bic,
          })
          .from(contactPartners)
          .where(inArray(contactPartners.id, ids));
  const byId = new Map(rows.map((row) => [row.id, row]));
  const diverse = (side: PartnerSide, name: string): ExtfRecord =>
    new Map([
      [1, withLength(String(DIVERSE[side]), header.accountLength)],
      [2, name],
      [7, "2"],
    ]);
  const records = partners
    .toSorted((left, right) => left.number - right.number)
    .flatMap(({ partnerId, number }): ExtfRecord[] => {
      const partner = byId.get(partnerId);
      if (!partner) {
        return [];
      }
      const person = partner.kind === PartnerKind.PERSON;
      const record = new Map([
        [1, withLength(String(number), header.accountLength)],
        [7, person ? "1" : "2"],
        [8, extfText(partner.name, 15)],
      ]);
      if (person) {
        record.set(4, extfText(partner.lastName ?? partner.name, 30));
        record.set(5, extfText(partner.firstName ?? "", 30));
      } else {
        record.set(2, extfText(partner.name, 50));
      }
      const vatNumber =
        partner.vatNumber && compactVatNumber(partner.vatNumber);
      if (vatNumber && /^[A-Z]{2}/u.test(vatNumber)) {
        record.set(9, vatNumber.slice(0, 2));
        record.set(10, vatNumber.slice(2, 15));
      }
      if (partner.street || partner.city) {
        record.set(15, "STR");
        record.set(16, extfText(partner.street ?? "", 36));
        // The field takes digits only. "1015 CN" stands before the town instead.
        const postalCode = (partner.postalCode ?? "").trim();
        const digits = /^\d{0,10}$/u.test(postalCode);
        record.set(18, digits ? postalCode : "");
        record.set(
          19,
          extfText(
            `${digits ? "" : postalCode} ${partner.city ?? ""}`.trim(),
            30,
          ),
        );
        record.set(20, partner.country ?? "");
        record.set(22, extfText(partner.addition ?? "", 36));
        record.set(26, "1");
      }
      record.set(29, extfText(partner.phone ?? "", 60));
      record.set(33, extfText(partner.email ?? "", 60));
      record.set(99, extfText(partner.code ?? "", 15));
      const iban = partner.iban?.replaceAll(/\s/gu, "").toUpperCase();
      if (iban) {
        record.set(44, iban.slice(0, 2));
        record.set(45, iban.slice(0, 34));
        record.set(47, partner.bic?.replaceAll(/\s/gu, "").slice(0, 11) ?? "");
        record.set(49, "1");
      }
      return [record];
    });
  return writeExtf(PARTNERS, header, [
    diverse("customer", "Diverse Kunden"),
    diverse("supplier", "Diverse Lieferanten"),
    ...records,
  ]);
}

/** Names of the accounts as the company knows them. */
export function accountNameFile(
  header: ExtfHeader,
  accounts: Collected["accounts"],
): Buffer {
  const names = new Map<string, string>();
  for (const { datevAccount, name, personal } of accounts) {
    // Two own accounts on one DATEV account: the first name stays.
    if (datevAccount && !personal && !names.has(datevAccount)) {
      names.set(datevAccount, name);
    }
  }
  return writeExtf(
    ACCOUNT_NAMES,
    header,
    [...names].map(
      ([account, name]) =>
        new Map([
          [1, withLength(account, header.accountLength)],
          [2, extfText(name, 40)],
          [3, "de-DE"],
          [4, extfText(name, 300)],
        ]),
    ),
  );
}

const ATTACHED_TO = {
  invoice: AttachmentRecordType.INVOICE,
  bill: AttachmentRecordType.BILL,
  expenseReport: AttachmentRecordType.EXPENSE_REPORT,
  vendorCredit: AttachmentRecordType.VENDOR_CREDIT,
  entry: AttachmentRecordType.JOURNAL_ENTRY,
} as const;

/** Received originals and attached files of the entries, without their contents. */
export async function storedFiles(
  tx: Reader,
  companyId: string,
  entries: readonly CollectedEntry[],
): Promise<
  {
    id: string;
    source: "original" | "attachment";
    fileId: string;
    filename: string;
    length: number;
  }[]
> {
  const documents = new Map(
    entries.map(({ record }) => [record.id, record.kind]),
  );
  const ids = [...documents.keys()];
  if (ids.length === 0) {
    return [];
  }
  const originals = await tx
    .select({
      id: accountingOriginals.billId,
      fileId: accountingOriginals.id,
      filename: accountingOriginals.filename,
      length: accountingOriginals.length,
      sha256: accountingOriginals.sha256,
    })
    .from(accountingOriginals)
    .where(
      and(
        eq(accountingOriginals.companyId, companyId),
        inArray(accountingOriginals.billId, ids),
      ),
    )
    .orderBy(accountingOriginals.sequence);
  const attachments = await tx
    .select({
      id: recordAttachments.recordId,
      type: recordAttachments.recordType,
      fileId: recordAttachments.id,
      filename: recordAttachments.filename,
      length: recordAttachments.length,
      sha256: recordAttachments.sha256,
    })
    .from(recordAttachments)
    .where(
      and(
        eq(recordAttachments.companyId, companyId),
        inArray(recordAttachments.recordId, ids),
        isNull(recordAttachments.deletedAt),
      ),
    )
    .orderBy(recordAttachments.createdAt);
  const seen = new Set<string>();
  return [
    ...originals.map((row) => ({ ...row, source: "original" as const })),
    ...attachments
      .filter(({ id, type }) => {
        const kind = documents.get(id);
        return kind && ATTACHED_TO[kind] === type;
      })
      .map((row) => ({ ...row, source: "attachment" as const })),
  ].filter(({ id, sha256, filename }) => {
    const key = `${id}:${sha256}`;
    if (seen.has(key) || !isPackageFile(filename)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

export async function readFiles(
  tx: Reader,
  files: Awaited<ReturnType<typeof storedFiles>>,
): Promise<PackageFile[]> {
  const result: PackageFile[] = [];
  for (const { id, source, fileId, filename } of files) {
    const [row] =
      source === "original"
        ? await tx
            .select({ bytes: accountingOriginals.contents })
            .from(accountingOriginals)
            .where(eq(accountingOriginals.id, fileId))
        : await tx
            .select({ bytes: recordAttachments.contents })
            .from(recordAttachments)
            .where(eq(recordAttachments.id, fileId));
    if (row) {
      result.push({ id, filename, bytes: row.bytes });
    }
  }
  return result;
}

/** The company's own invoices as the PDF its customers get. */
export async function invoiceFile(
  invoiceId: string,
  userId: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<PackageFile | null> {
  const { DocumentDeliveryService } =
    await import("@/payment/document-delivery/service");
  const pdf = await DocumentDeliveryService.generateInvoicePdf(
    invoiceId,
    userId,
    locale,
    logger,
  );
  return pdf.success
    ? {
        id: invoiceId,
        filename: pdf.data.filename,
        bytes: Buffer.from(pdf.data.pdfBytes),
      }
    : null;
}

export function handoverHeader(
  company: DatevCompany & { consultantNumber: number; clientNumber: number },
  yearStart: string,
  createdAt: Date,
): ExtfHeader {
  return {
    consultantNumber: company.consultantNumber,
    clientNumber: company.clientNumber,
    yearStart,
    accountLength: company.accountLength,
    chart: company.chart.key === "DE_SKR04" ? "04" : "03",
    createdAt,
  };
}

/** For the person who opens the ZIP at the adviser's. */
export const readMe = (company: string, from: string, to: string): string =>
  [
    `Übergabe an die Steuerberatung: ${company}`,
    `Zeitraum: ${from} bis ${to}`,
    "",
    "EXTF_Buchungsstapel.csv: Buchungen (DATEV-Format, Kategorie 21, Version 13)",
    "EXTF_Debitoren_Kreditoren.csv: Kunden und Lieferanten (Kategorie 16, Version 5)",
    "EXTF_Kontenbeschriftungen.csv: Kontennamen (Kategorie 20, Version 3)",
    "Belege.zip: Belege mit document.xml für DATEV Belege online (XML-Schnittstelle online, Version 6.0)",
    "",
    "Reihenfolge: zuerst Kunden und Lieferanten, dann Belege.zip, dann der Buchungsstapel.",
    "Jede Buchung zeigt über den Beleglink auf ihren Beleg in Belege.zip.",
    "Die Buchungen sind nicht festgeschrieben.",
    "",
  ].join("\r\n");
