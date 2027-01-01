/** The books of a business year as tables for the audit. German: so are its readers. */

import "server-only";

import { and, asc, between, eq, gte, inArray, lt, lte, sql } from "drizzle-orm";
import { personNames } from "next-vibe/identity/user/names";

import { datevAccountOf } from "@/chart-of-accounts/datev/accounts";
import type { DatevCompany } from "@/chart-of-accounts/datev/collect";
import { datevAccounts } from "@/chart-of-accounts/datev/db";
import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountTypeOptions,
  JournalSourceTypeOptions,
  ledgerEntryStatuses,
  LineType,
  PeriodStatusOptions,
} from "@/chart-of-accounts/enum";
import { scopedTranslation as ledgerText } from "@/chart-of-accounts/i18n";
import { readableEntryText } from "@/chart-of-accounts/journal/shared/entry-text";
import { accountingPeriodReopenings } from "@/chart-of-accounts/period/[periodId]/reopen/db";
import { journalSelection } from "@/chart-of-accounts/shared/journal-selection";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { contactPartners } from "@/contacts/db";
import { cashBookDesks, cashBookVouchers } from "@/finance/cash-book/db";
import { CashAction } from "@/finance/cash-book/enum";
import { accountingOriginals } from "@/finance/document-archive/db";
import {
  paymentBills,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";

import type { AuditTable, AuditValue } from "./gdpdu";

type Reader = Pick<LedgerTransaction, "select">;
interface Range {
  from: string;
  to: string;
}

const isoDay = (date: Date | null): string | null =>
  date?.toISOString().slice(0, 10) ?? null;
/** "2027-01-31 14:05:09 UTC" */
const moment = (date: Date | null): string | null =>
  date ? `${date.toISOString().slice(0, 19).replace("T", " ")} UTC` : null;

const { t } = ledgerText.scopedT("de-DE");
const labels = (
  options: readonly { value: string; label: Parameters<typeof t>[0] }[],
): ReadonlyMap<string, string> =>
  new Map(options.map(({ value, label }) => [value, t(label)]));
const SOURCES = labels(JournalSourceTypeOptions);
const ACCOUNT_TYPES = labels(AccountTypeOptions);
const PERIOD_STATES = labels(PeriodStatusOptions);

const text = (name: string, description?: string) =>
  ({ name, description, kind: "text" }) as const;
const key = (name: string, description?: string) =>
  ({ name, description, kind: "text", key: true }) as const;
const date = (name: string, description?: string) =>
  ({ name, description, kind: "date" }) as const;
const amount = (name: string, description?: string) =>
  ({ name, description, kind: "amount" }) as const;
const count = (name: string, description?: string) =>
  ({ name, description, kind: "count" }) as const;

/** Chart of accounts with opening balance, movements and closing balance. */
async function accountTable(
  tx: Reader,
  companyId: string,
  range: Range,
  datev: DatevCompany | null,
): Promise<AuditTable> {
  const euro = sql`coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`;
  const before = lt(
    journalEntries.date,
    new Date(`${range.from}T00:00:00.000Z`),
  );
  const debit = eq(journalEntryLines.type, LineType.DEBIT);
  const rows = await tx
    .select({
      code: accountNodes.code,
      name: accountNodes.name,
      type: accountNodes.type,
      isActive: accountNodes.isActive,
      templateNodeId: accountNodes.templateNodeId,
      own: datevAccounts.datevAccount,
      opening:
        sql<number>`coalesce(sum(case when ${before} then case when ${debit} then ${euro} else -${euro} end end), 0)`.mapWith(
          Number,
        ),
      debit:
        sql<number>`coalesce(sum(case when not (${before}) and ${debit} then ${euro} end), 0)`.mapWith(
          Number,
        ),
      credit:
        sql<number>`coalesce(sum(case when not (${before}) and not (${debit}) then ${euro} end), 0)`.mapWith(
          Number,
        ),
    })
    .from(accountNodes)
    .leftJoin(datevAccounts, eq(datevAccounts.accountId, accountNodes.id))
    .leftJoin(
      journalEntryLines,
      eq(journalEntryLines.accountId, accountNodes.id),
    )
    .leftJoin(
      journalEntries,
      and(
        eq(journalEntries.id, journalEntryLines.journalEntryId),
        inArray(journalEntries.status, ledgerEntryStatuses),
        journalSelection({ dateTo: range.to }),
      ),
    )
    .where(
      and(
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.isPostable, true),
      ),
    )
    .groupBy(accountNodes.id, datevAccounts.datevAccount)
    .orderBy(asc(accountNodes.code));
  return {
    name: "Konten",
    description: "Kontenplan mit Salden in Euro, Soll positiv",
    columns: [
      key("Konto"),
      text("Bezeichnung"),
      text("Art"),
      text("DATEV-Konto", "Konto im Kontenrahmen SKR03 oder SKR04"),
      amount("Anfangssaldo", "Alle Buchungen vor dem Zeitraum"),
      amount("Soll", "Summe im Zeitraum"),
      amount("Haben", "Summe im Zeitraum"),
      amount("Endsaldo"),
      text("Aktiv"),
    ],
    rows: rows.map((row) => {
      const { opening, debit: debits, credit: credits } = row;
      return [
        row.code,
        row.name,
        ACCOUNT_TYPES.get(row.type) ?? row.type,
        datev &&
          datevAccountOf(
            {
              code: row.code,
              own: row.own,
              fromTemplate: row.templateNodeId !== null,
            },
            datev.chart,
          ),
        opening,
        debits,
        credits,
        opening + debits - credits,
        row.isActive ? "ja" : "nein",
      ];
    }),
  };
}

async function journalTable(
  tx: Reader,
  companyId: string,
  range: Range,
): Promise<AuditTable> {
  const rows = await tx
    .select({
      id: journalEntries.id,
      number: journalEntries.entryNumber,
      day: journalEntries.date,
      createdAt: journalEntries.createdAt,
      postedAt: journalEntries.postedAt,
      postedBy: journalEntries.postedByUserId,
      description: journalEntries.description,
      memo: journalEntries.memo,
      sourceType: journalEntries.sourceType,
      status: journalEntries.status,
      reversalOfId: journalEntries.reversalOfId,
      reversedById: journalEntries.reversedById,
      code: accountNodes.code,
      type: journalEntryLines.type,
      amount: journalEntryLines.amount,
      currency: journalEntryLines.currency,
      euro: journalEntryLines.functionalAmount,
      rate: journalEntryLines.exchangeRate,
    })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        inArray(journalEntries.status, ledgerEntryStatuses),
        journalSelection({ dateFrom: range.from, dateTo: range.to }),
      ),
    )
    .orderBy(
      asc(journalEntries.date),
      asc(journalEntries.entryNumber),
      asc(journalEntries.id),
      asc(journalEntryLines.sortOrder),
      asc(journalEntryLines.id),
    );
  const people = await personNames(
    tx,
    rows.map(({ postedBy }) => postedBy),
  );
  // A reversal may lie in another year than what it takes back.
  const linkedIds = [
    ...new Set(
      rows.flatMap(({ reversalOfId, reversedById }) =>
        [reversalOfId, reversedById].flatMap((id) => id ?? []),
      ),
    ),
  ];
  const linked = new Map(
    linkedIds.length === 0
      ? []
      : (
          await tx
            .select({
              id: journalEntries.id,
              number: journalEntries.entryNumber,
            })
            .from(journalEntries)
            .where(inArray(journalEntries.id, linkedIds))
        ).map(({ id, number }) => [id, number] as const),
  );
  let line = 0;
  let entry = "";
  return {
    name: "Buchungen",
    description: "Festgeschriebene Buchungen, eine Zeile je Konto",
    references: [{ columns: ["Konto"], table: "Konten" }],
    columns: [
      key("Buchungsnummer"),
      { ...count("Zeile"), key: true },
      date("Buchungsdatum"),
      text("Konto"),
      amount("Soll", "Betrag in Euro"),
      amount("Haben", "Betrag in Euro"),
      text("Waehrung", "Währung des Belegs"),
      amount("Waehrungsbetrag", "Betrag in der Währung des Belegs"),
      { name: "Kurs", kind: "rate" } as const,
      text("Buchungstext"),
      text("Notiz"),
      text("Herkunft", "Vorgang, der die Buchung ausgelöst hat"),
      text("Erfasst", "Zeitpunkt der Erfassung"),
      text("Festgeschrieben", "Zeitpunkt der Festschreibung"),
      text("Gebucht von"),
      text("Storno von", "Buchungsnummer, die diese Buchung zurücknimmt"),
      text("Storniert durch", "Buchungsnummer der Rücknahme"),
    ],
    rows: rows.map((row) => {
      line = row.id === entry ? line + 1 : 1;
      entry = row.id;
      const euro = row.euro ?? row.amount;
      const isDebit = row.type === LineType.DEBIT;
      return [
        row.number,
        line,
        isoDay(row.day),
        row.code,
        isDebit ? euro : 0,
        isDebit ? 0 : euro,
        row.currency,
        row.amount,
        row.rate ?? 1,
        readableEntryText(row.description, "de-DE"),
        row.memo,
        SOURCES.get(row.sourceType) ?? row.sourceType,
        moment(row.createdAt),
        moment(row.postedAt),
        row.postedBy ? (people.get(row.postedBy) ?? row.postedBy) : "System",
        row.reversalOfId ? (linked.get(row.reversalOfId) ?? null) : null,
        row.reversedById ? (linked.get(row.reversedById) ?? null) : null,
      ];
    }),
  };
}

const shortState = (value: string): string => value.split(".").at(-1) ?? value;

async function documentTables(
  tx: Reader,
  companyId: string,
  range: Range,
): Promise<AuditTable[]> {
  const invoices = await tx
    .select({
      id: paymentInvoices.id,
      number: paymentInvoices.invoiceNumber,
      sequence: paymentInvoices.invoiceSequenceNumber,
      day: paymentInvoices.invoiceDate,
      partnerId: paymentInvoices.partnerId,
      amount: paymentInvoices.amount,
      currency: paymentInvoices.currency,
      status: paymentInvoices.status,
      createdAt: paymentInvoices.createdAt,
      entry: journalEntries.entryNumber,
    })
    .from(paymentInvoices)
    .leftJoin(
      journalEntries,
      eq(journalEntries.id, paymentInvoices.journalEntryId),
    )
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        between(paymentInvoices.invoiceDate, range.from, range.to),
      ),
    )
    .orderBy(
      asc(paymentInvoices.invoiceSequenceNumber),
      asc(paymentInvoices.invoiceDate),
      asc(paymentInvoices.id),
    );
  const lines = await tx
    .select({
      invoiceId: paymentInvoiceLines.invoiceId,
      description: paymentInvoiceLines.description,
      quantity: paymentInvoiceLines.quantity,
      unitPrice: paymentInvoiceLines.unitPrice,
      taxRate: paymentInvoiceLines.taxRate,
      taxAmount: paymentInvoiceLines.taxAmount,
      total: paymentInvoiceLines.lineTotal,
    })
    .from(paymentInvoiceLines)
    .innerJoin(
      paymentInvoices,
      eq(paymentInvoices.id, paymentInvoiceLines.invoiceId),
    )
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        between(paymentInvoices.invoiceDate, range.from, range.to),
      ),
    )
    .orderBy(
      asc(paymentInvoices.invoiceSequenceNumber),
      asc(paymentInvoiceLines.invoiceId),
      asc(paymentInvoiceLines.sortOrder),
    );
  const bills = await tx
    .select({
      id: paymentBills.id,
      number: paymentBills.billNumber,
      day: paymentBills.billDate,
      supplierId: paymentBills.vendorId,
      supplier: paymentBills.supplierName,
      vatNumber: paymentBills.supplierVatNumber,
      net: paymentBills.subtotal,
      tax: paymentBills.taxAmount,
      total: paymentBills.total,
      currency: paymentBills.currency,
      status: paymentBills.status,
      createdAt: paymentBills.createdAt,
      entry: journalEntries.entryNumber,
    })
    .from(paymentBills)
    .leftJoin(
      journalEntries,
      eq(journalEntries.id, paymentBills.journalEntryId),
    )
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        gte(paymentBills.billDate, new Date(`${range.from}T00:00:00.000Z`)),
        lte(paymentBills.billDate, new Date(`${range.to}T23:59:59.999Z`)),
      ),
    )
    .orderBy(asc(paymentBills.billDate), asc(paymentBills.id));
  const originals =
    bills.length === 0
      ? []
      : await tx
          .select({
            billId: accountingOriginals.billId,
            filename: accountingOriginals.filename,
            length: accountingOriginals.length,
            sha256: accountingOriginals.sha256,
            recordedAt: accountingOriginals.recordedAt,
          })
          .from(accountingOriginals)
          .where(
            and(
              eq(accountingOriginals.companyId, companyId),
              inArray(
                accountingOriginals.billId,
                bills.map(({ id }) => id),
              ),
            ),
          )
          .orderBy(accountingOriginals.sequence);
  const partnerIds = [
    ...new Set(
      [
        ...invoices.map(({ partnerId }) => partnerId),
        ...bills.map(({ supplierId }) => supplierId),
      ].flatMap((id) => id ?? []),
    ),
  ];
  const partners =
    partnerIds.length === 0
      ? []
      : await tx
          .select()
          .from(contactPartners)
          .where(inArray(contactPartners.id, partnerIds))
          .orderBy(asc(contactPartners.name));
  const names = new Map(partners.map(({ id, name }) => [id, name]));
  const positions = new Map<string, number>();
  return [
    {
      name: "Geschaeftspartner",
      description: "Kunden und Lieferanten der Belege im Zeitraum",
      columns: [
        key("Partner-ID"),
        text("Name"),
        text("Nummer"),
        text("USt-IdNr"),
        text("Strasse"),
        text("PLZ"),
        text("Ort"),
        text("Land"),
      ],
      rows: partners.map((partner) => [
        partner.id,
        partner.name,
        partner.code,
        partner.vatNumber,
        [partner.addressLine1, partner.addressLine2].filter(Boolean).join(", "),
        partner.postalCode,
        partner.city,
        partner.country,
      ]),
    },
    {
      name: "Ausgangsrechnungen",
      description: "Rechnungen und Gutschriften an Kunden",
      columns: [
        key("Beleg-ID"),
        text("Nummer"),
        count("Laufende Nummer", "Zähler je Firma"),
        date("Datum"),
        text("Partner-ID"),
        text("Kunde"),
        amount("Brutto", "In der Währung des Belegs, Gutschriften negativ"),
        text("Waehrung"),
        text("Status"),
        text("Buchungsnummer"),
        text("Erfasst"),
      ],
      rows: invoices.map((row) => [
        row.id,
        row.number,
        row.sequence,
        row.day,
        row.partnerId,
        row.partnerId ? (names.get(row.partnerId) ?? null) : null,
        Number(row.amount),
        row.currency,
        shortState(row.status),
        row.entry,
        moment(row.createdAt),
      ]),
    },
    {
      name: "Ausgangsrechnungspositionen",
      description: "Zeilen der Ausgangsrechnungen",
      references: [{ columns: ["Beleg-ID"], table: "Ausgangsrechnungen" }],
      columns: [
        key("Beleg-ID"),
        { ...count("Position"), key: true },
        text("Beschreibung"),
        { name: "Menge", kind: "rate" } as const,
        { name: "Einzelpreis", kind: "rate" } as const,
        amount("Steuersatz", "In Prozent"),
        amount("Steuer"),
        amount("Gesamt"),
      ],
      rows: lines.map((row) => {
        const position = (positions.get(row.invoiceId) ?? 0) + 1;
        positions.set(row.invoiceId, position);
        return [
          row.invoiceId,
          position,
          row.description,
          row.quantity,
          row.unitPrice,
          row.taxRate * 100,
          row.taxAmount,
          row.total,
        ];
      }),
    },
    {
      name: "Eingangsrechnungen",
      description: "Rechnungen von Lieferanten",
      columns: [
        key("Beleg-ID"),
        text("Rechnungsnummer"),
        date("Datum"),
        text("Partner-ID"),
        text("Lieferant"),
        text("USt-IdNr"),
        amount("Netto"),
        amount("Steuer"),
        amount("Brutto"),
        text("Waehrung"),
        text("Status"),
        text("Buchungsnummer"),
        text("Erfasst"),
      ],
      rows: bills.map((row) => [
        row.id,
        row.number,
        isoDay(row.day),
        row.supplierId,
        row.supplier,
        row.vatNumber,
        row.net,
        row.tax,
        row.total,
        row.currency,
        shortState(row.status),
        row.entry,
        moment(row.createdAt),
      ]),
    },
    {
      name: "Originalbelege",
      description:
        "Empfangene Dateien zu Eingangsrechnungen, unverändert aufbewahrt",
      references: [{ columns: ["Beleg-ID"], table: "Eingangsrechnungen" }],
      columns: [
        text("Beleg-ID"),
        text("Dateiname"),
        count("Groesse", "In Byte"),
        text("SHA-256", "Prüfsumme der Datei beim Eingang"),
        text("Erfasst"),
      ],
      rows: originals.map((row) => [
        row.billId,
        row.filename,
        row.length,
        row.sha256,
        moment(row.recordedAt),
      ]),
    },
  ];
}

async function periodTables(
  tx: Reader,
  companyId: string,
  range: Range,
): Promise<AuditTable[]> {
  const inRange = and(
    eq(accountingPeriods.companyId, companyId),
    lte(accountingPeriods.startDate, new Date(`${range.to}T23:59:59.999Z`)),
    gte(accountingPeriods.endDate, new Date(`${range.from}T00:00:00.000Z`)),
  );
  const periods = await tx
    .select()
    .from(accountingPeriods)
    .where(inRange)
    .orderBy(asc(accountingPeriods.startDate));
  const reopened = await tx
    .select({
      name: accountingPeriods.name,
      closedAt: accountingPeriodReopenings.closedAt,
      closedBy: accountingPeriodReopenings.closedByUserId,
      reopenedAt: accountingPeriodReopenings.reopenedAt,
      reopenedBy: accountingPeriodReopenings.reopenedByUserId,
      reason: accountingPeriodReopenings.reason,
    })
    .from(accountingPeriodReopenings)
    .innerJoin(
      accountingPeriods,
      eq(accountingPeriods.id, accountingPeriodReopenings.periodId),
    )
    .where(inRange)
    .orderBy(asc(accountingPeriodReopenings.reopenedAt));
  const people = await personNames(tx, [
    ...periods.map(({ closedByUserId }) => closedByUserId),
    ...reopened.flatMap(({ closedBy, reopenedBy }) => [closedBy, reopenedBy]),
  ]);
  const who = (id: string | null): string | null =>
    id && (people.get(id) ?? id);
  return [
    {
      name: "Perioden",
      description: "Buchungszeiträume und ihr Abschluss",
      columns: [
        key("Periode"),
        date("Von"),
        date("Bis"),
        text("Status"),
        text("Abgeschlossen"),
        text("Abgeschlossen von"),
      ],
      rows: periods.map((row) => [
        row.name,
        isoDay(row.startDate),
        isoDay(row.endDate),
        PERIOD_STATES.get(row.status) ?? row.status,
        moment(row.closedAt),
        who(row.closedByUserId),
      ]),
    },
    {
      name: "Wiedereroeffnungen",
      description: "Abgeschlossene Zeiträume, die wieder geöffnet wurden",
      columns: [
        text("Periode"),
        text("Abgeschlossen"),
        text("Abgeschlossen von"),
        text("Geoeffnet"),
        text("Geoeffnet von"),
        text("Grund"),
      ],
      rows: reopened.map((row) => [
        row.name,
        moment(row.closedAt),
        who(row.closedBy),
        moment(row.reopenedAt),
        who(row.reopenedBy),
        row.reason,
      ]),
    },
  ];
}

async function cashTable(
  tx: Reader,
  companyId: string,
  range: Range,
): Promise<AuditTable> {
  const rows = await tx
    .select({
      desk: cashBookDesks.code,
      currency: cashBookDesks.currency,
      position: cashBookVouchers.position,
      day: cashBookVouchers.bookedOn,
      direction: cashBookVouchers.direction,
      sequence: cashBookVouchers.sequence,
      amount: cashBookVouchers.amount,
      balance: cashBookVouchers.balanceAfter,
      reason: cashBookVouchers.reason,
      counterparty: cashBookVouchers.counterparty,
      evidence: cashBookVouchers.evidence,
    })
    .from(cashBookVouchers)
    .innerJoin(cashBookDesks, eq(cashBookDesks.id, cashBookVouchers.deskId))
    .where(
      and(
        eq(cashBookVouchers.companyId, companyId),
        between(cashBookVouchers.bookedOn, range.from, range.to),
      ),
    )
    .orderBy(asc(cashBookDesks.code), asc(cashBookVouchers.position));
  return {
    name: "Kassenbuch",
    description: "Einnahmen und Ausgaben der offenen Ladenkasse",
    columns: [
      key("Kasse"),
      { ...count("Position", "Zähler je Kasse"), key: true },
      date("Datum"),
      text("Belegnummer"),
      amount("Einnahme"),
      amount("Ausgabe"),
      amount("Bestand", "Nach der Buchung"),
      text("Waehrung"),
      text("Grund"),
      text("Partner"),
      text("Nachweis"),
    ],
    rows: rows.map((row): AuditValue[] => {
      const isIn = row.direction === CashAction.IN;
      return [
        row.desk,
        row.position,
        row.day,
        `${isIn ? "E" : "A"}-${row.sequence}`,
        isIn ? Number(row.amount) : 0,
        isIn ? 0 : Number(row.amount),
        Number(row.balance),
        row.currency,
        row.reason,
        row.counterparty,
        row.evidence,
      ];
    }),
  };
}

export async function auditTables(
  tx: Reader,
  companyId: string,
  range: Range,
  datev: DatevCompany | null,
): Promise<AuditTable[]> {
  return [
    await accountTable(tx, companyId, range, datev),
    await journalTable(tx, companyId, range),
    ...(await documentTables(tx, companyId, range)),
    ...(await periodTables(tx, companyId, range)),
    await cashTable(tx, companyId, range),
  ];
}
