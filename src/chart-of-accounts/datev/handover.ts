/**
 * The files of a handover: three in the DATEV format, the documents and a note
 * for the adviser. No server code: the browser can build them too.
 */

import { PartnerKind } from "@/contacts/enum";
import { archiveZip } from "@/finance/document-archive/zip";

import { plainNumber } from "./accounts";
import type {
  Collected,
  CollectedEntry,
  DatevCompany,
  PartnerSide,
} from "./collect";
import { ACCOUNT_NAMES, BOOKINGS, PARTNERS } from "./columns";
import { documentPackage, type PackageFile } from "./documents";
import {
  extfAmount,
  extfDocumentNumber,
  type ExtfHeader,
  type ExtfRecord,
  extfText,
  writeExtf,
} from "./extf";

/** Numbers of entries without a known customer or supplier. */
export const DIVERSE = { customer: 10_000, supplier: 70_000 } as const;

/** What the adviser learns about a customer or a supplier. */
export interface HandoverPartner {
  id: string;
  kind: (typeof PartnerKind)[keyof typeof PartnerKind];
  name: string;
  firstName: string | null;
  lastName: string | null;
  code: string | null;
  vatNumber: string | null;
  street: string | null;
  addition: string | null;
  postalCode: string | null;
  city: string | null;
  country: string | null;
  phone: string | null;
  email: string | null;
  iban: string | null;
  bic: string | null;
}

/** Longer account numbers keep the meaning and add zeros: 8400 = 84000. */
const withLength = (account: string, length: number): string =>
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

function bookingFile(
  header: ExtfHeader,
  entries: readonly CollectedEntry[],
  linked: ReadonlySet<string>,
): Uint8Array {
  return writeExtf(
    BOOKINGS,
    header,
    entries.flatMap((entry) =>
      bookingRecords(entry, header.accountLength, linked),
    ),
  );
}

function partnerFile(
  header: ExtfHeader,
  partners: Collected["partners"],
  details: readonly HandoverPartner[],
): Uint8Array {
  const byId = new Map(details.map((row) => [row.id, row]));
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
function accountNameFile(
  header: ExtfHeader,
  accounts: Collected["accounts"],
): Uint8Array {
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

function handoverHeader(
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
function readMe(
  { company, range, note }: Handover,
  withDocuments: boolean,
): string {
  const documents = (...lines: string[]): string[] =>
    withDocuments ? lines : [];
  return [
    `Übergabe an die Steuerberatung: ${company.name}`,
    `Zeitraum: ${range.from} bis ${range.to}`,
    ...(note ? [note] : []),
    "",
    "EXTF_Buchungsstapel.csv: Buchungen (DATEV-Format, Kategorie 21, Version 13)",
    "EXTF_Debitoren_Kreditoren.csv: Kunden und Lieferanten (Kategorie 16, Version 5)",
    "EXTF_Kontenbeschriftungen.csv: Kontennamen (Kategorie 20, Version 3)",
    ...documents(
      "Belege.zip: Belege mit document.xml für DATEV Belege online (XML-Schnittstelle online, Version 6.0)",
    ),
    "",
    `Reihenfolge: zuerst Kunden und Lieferanten, dann ${withDocuments ? "Belege.zip, dann " : ""}der Buchungsstapel.`,
    ...documents(
      "Jede Buchung zeigt über den Beleglink auf ihren Beleg in Belege.zip.",
    ),
    "Die Buchungen sind nicht festgeschrieben.",
    "",
  ].join("\r\n");
}

export interface Handover {
  company: DatevCompany & { consultantNumber: number; clientNumber: number };
  /** `yearStart` is the first day of the business year both days lie in. */
  range: { from: string; to: string; yearStart: string };
  collected: Pick<Collected, "entries" | "accounts" | "partners">;
  partners: readonly HandoverPartner[];
  documents: readonly PackageFile[];
  createdAt: Date;
  /** One more line for the adviser. */
  note?: string;
}

/** One booking for each row a ledger entry becomes. */
export function bookingCount(
  entries: readonly Pick<CollectedEntry, "rows">[],
): number {
  return entries.reduce((sum, { rows }) => sum + rows.length, 0);
}

/** The one file that goes to the adviser. */
export function handoverZip(handover: Handover): {
  filename: string;
  bytes: Uint8Array<ArrayBuffer>;
} {
  const { company, range, collected, partners, documents, createdAt } =
    handover;
  const header = handoverHeader(company, range.yearStart, createdAt);
  return {
    filename: `DATEV_${range.from}_${range.to}.zip`,
    bytes: archiveZip([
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
          new Set(documents.map(({ id }) => id)),
        ),
      },
      {
        path: "EXTF_Debitoren_Kreditoren.csv",
        bytes: partnerFile(header, collected.partners, partners),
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
        bytes: new TextEncoder().encode(
          `\uFEFF${readMe(handover, documents.length > 0)}`,
        ),
      },
    ]),
  };
}
