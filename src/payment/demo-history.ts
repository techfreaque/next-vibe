/**
 * Four months of demo history for the demo studio (a Berlin design and print
 * studio): customer invoices (paid, open, overdue, one credit note), supplier
 * bills (paid, open, overdue), quotes in every state and the bank lines of
 * the payments, most matched, some left to reconcile. Every document posts to
 * the ledger like the real flow. Dates are relative to the first seed run;
 * stable ids keep reruns a no-op.
 */

import { and, eq, gte, inArray, lt } from "drizzle-orm";
import { withTransaction } from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  accountingPeriods,
  accountNodes,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  automaticPostingAccountOrder,
  type AutoPostLine,
  postJournalEntry,
} from "@/chart-of-accounts/shared/auto-post";
import { nextAccountingDay } from "@/chart-of-accounts/shared/journal-validation";
import {
  findOpenPeriod,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import {
  demoRecordId,
  findDemoCompany,
} from "@/companies/demo-company.repository";
import { contactPartners } from "@/contacts/db";
import { bankStatementLines } from "@/finance/bank/db";
import { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import {
  paymentBillLines,
  paymentBills,
  paymentEstimateLines,
  paymentEstimates,
  paymentInvoiceLines,
  paymentInvoices,
} from "./db";
import { BillStatus, EstimateStatus, InvoiceStatus } from "./enum";
import { calculateInvoiceLine } from "./invoice/line/shared/amounts";

const currency = "EUR";
const taxRate = 0.19;

interface DocLine {
  description: string;
  quantity: number;
  unitPrice: number;
}

interface DemoInvoice {
  key: string;
  partnerKey: string;
  issuedDaysAgo: number;
  termsDays: number;
  lines: DocLine[];
  /** Days after issue the customer paid; null = still open. */
  paidAfter: number | null;
  /** Bank line already matched to the receipt. */
  matched: boolean;
}

const INVOICES: DemoInvoice[] = [
  {
    key: "theater-brochure",
    partnerKey: "buehnenhaus",
    issuedDaysAgo: 112,
    termsDays: 30,
    lines: [
      {
        description: "Season brochure layout, 48 pages",
        quantity: 1,
        unitPrice: 2400,
      },
      {
        description: "Print 5,000 brochures, saddle stitched",
        quantity: 5000,
        unitPrice: 0.54,
      },
    ],
    paidAfter: 26,
    matched: true,
  },
  {
    key: "kiez-menus",
    partnerKey: "kiezbaeckerei",
    issuedDaysAgo: 96,
    termsDays: 14,
    lines: [
      {
        description: "Menu cards A4, laminated",
        quantity: 200,
        unitPrice: 1.85,
      },
      { description: "Window sticker set", quantity: 2, unitPrice: 85 },
    ],
    paidAfter: 12,
    matched: true,
  },
  {
    key: "greenleaf-workshop",
    partnerKey: "greenleaf",
    issuedDaysAgo: 82,
    termsDays: 30,
    lines: [
      {
        description: "Packaging concept workshop (hours)",
        quantity: 8,
        unitPrice: 95,
      },
    ],
    paidAfter: 21,
    matched: true,
  },
  {
    key: "nordhafen-reprint",
    partnerKey: "nordhafen",
    issuedDaysAgo: 71,
    termsDays: 30,
    lines: [
      {
        description: "Annual report reprint, 500 copies",
        quantity: 500,
        unitPrice: 6.4,
      },
      { description: "Courier Berlin - Hamburg", quantity: 1, unitPrice: 65 },
    ],
    paidAfter: 29,
    matched: true,
  },
  {
    key: "ostlicht-posters",
    partnerKey: "galerie-ost",
    issuedDaysAgo: 61,
    termsDays: 14,
    lines: [
      { description: "Exhibition posters A1", quantity: 50, unitPrice: 12.5 },
      { description: "Poster design", quantity: 1, unitPrice: 480 },
    ],
    paidAfter: null,
    matched: false,
  },
  {
    key: "lindenhof-sketches",
    partnerKey: "lindenhof",
    issuedDaysAgo: 52,
    termsDays: 7,
    lines: [
      {
        description: "Logo sketches, three directions",
        quantity: 1,
        unitPrice: 650,
      },
    ],
    paidAfter: 6,
    matched: true,
  },
  {
    key: "havelrad-retouch",
    partnerKey: "havelrad",
    issuedDaysAgo: 41,
    termsDays: 14,
    lines: [
      { description: "Product photo retouching", quantity: 24, unitPrice: 18 },
    ],
    paidAfter: null,
    matched: false,
  },
  {
    key: "mauerpark-deposit",
    partnerKey: "mauerpark",
    issuedDaysAgo: 30,
    termsDays: 21,
    lines: [
      {
        description: "Festival identity 2027, first instalment 40 %",
        quantity: 1,
        unitPrice: 3400,
      },
    ],
    paidAfter: 18,
    matched: false,
  },
  {
    key: "greenleaf-concepts",
    partnerKey: "greenleaf",
    issuedDaysAgo: 24,
    termsDays: 30,
    lines: [
      { description: "Label concepts (hours)", quantity: 30.5, unitPrice: 95 },
    ],
    paidAfter: null,
    matched: false,
  },
  {
    key: "spreewerk-signs",
    partnerKey: "spreewerk",
    issuedDaysAgo: 9,
    termsDays: 30,
    lines: [
      {
        description: "Door signs, acrylic 30 x 10 cm",
        quantity: 12,
        unitPrice: 45,
      },
    ],
    paidAfter: null,
    matched: false,
  },
  {
    key: "alpenblick-draft",
    partnerKey: "alpenblick",
    issuedDaysAgo: 4,
    termsDays: 14,
    lines: [
      {
        description: "Guest guide design, first draft",
        quantity: 1,
        unitPrice: 1200,
      },
    ],
    paidAfter: null,
    matched: false,
  },
];

/** Credit note: 20 of the bakery's menu cards were misprinted. */
const CREDIT_NOTE = {
  key: "kiez-menus-credit",
  originalKey: "kiez-menus",
  issuedDaysAgo: 90,
  line: { description: "Misprinted menu cards", quantity: 20, unitPrice: 1.85 },
  reason: "20 menu cards were printed with a wrong price.",
};

interface DemoBill {
  key: string;
  vendorCode: string;
  number: string;
  issuedDaysAgo: number;
  termsDays: number;
  materials: boolean;
  lines: DocLine[];
  paidAfter: number | null;
  matched: boolean;
}

const BILLS: DemoBill[] = [
  {
    key: "paper-sep",
    vendorCode: "PAPIER-HAVEL",
    number: "PH-24817",
    issuedDaysAgo: 105,
    termsDays: 30,
    materials: true,
    lines: [
      {
        description: "Offset paper 135 g, SRA3, 20 reams",
        quantity: 20,
        unitPrice: 38.5,
      },
    ],
    paidAfter: 24,
    matched: true,
  },
  {
    key: "ink-oct",
    vendorCode: "FARBWERK",
    number: "FN-2026-1193",
    issuedDaysAgo: 77,
    termsDays: 14,
    materials: true,
    lines: [
      {
        description: "Process inks CMYK, 4 x 2.5 kg",
        quantity: 4,
        unitPrice: 64,
      },
    ],
    paidAfter: 10,
    matched: true,
  },
  {
    key: "courier-oct",
    vendorCode: "SPREEBOTE",
    number: "SB-10-5521",
    issuedDaysAgo: 58,
    termsDays: 14,
    materials: false,
    lines: [
      { description: "Courier runs October", quantity: 11, unitPrice: 14.9 },
    ],
    paidAfter: 9,
    matched: true,
  },
  {
    key: "rip-licence",
    vendorCode: "TECH-DE",
    number: "TC-77310",
    issuedDaysAgo: 44,
    termsDays: 14,
    materials: false,
    lines: [
      {
        description: "RIP software licence, 12 months",
        quantity: 1,
        unitPrice: 590,
      },
    ],
    paidAfter: 12,
    matched: false,
  },
  {
    key: "paper-nov",
    vendorCode: "PAPIER-HAVEL",
    number: "PH-25102",
    issuedDaysAgo: 38,
    termsDays: 30,
    materials: true,
    lines: [
      {
        description: "Uncoated paper 300 g for packaging proofs",
        quantity: 8,
        unitPrice: 52,
      },
      { description: "Freight", quantity: 1, unitPrice: 35 },
    ],
    paidAfter: null,
    matched: false,
  },
  {
    key: "ink-dec",
    vendorCode: "FARBWERK",
    number: "FN-2026-1342",
    issuedDaysAgo: 8,
    termsDays: 14,
    materials: true,
    lines: [
      {
        description: "Pantone mixing set for Greenleaf green",
        quantity: 1,
        unitPrice: 186,
      },
    ],
    paidAfter: null,
    matched: false,
  },
];

interface DemoQuote {
  key: string;
  partnerKey: string;
  title: string;
  status: (typeof EstimateStatus)[keyof typeof EstimateStatus];
  issuedDaysAgo: number;
  lines: DocLine[];
}

const QUOTES: DemoQuote[] = [
  {
    key: "havelrad-catalogue",
    partnerKey: "havelrad",
    title: "Spring catalogue 2027",
    status: EstimateStatus.DRAFT,
    issuedDaysAgo: 1,
    lines: [
      {
        description: "Catalogue design, 32 pages",
        quantity: 1,
        unitPrice: 3200,
      },
      { description: "Print 3,000 copies", quantity: 3000, unitPrice: 1.05 },
    ],
  },
  {
    key: "lindenhof-rebrand",
    partnerKey: "lindenhof",
    title: "Café rebrand: logo, cups, menu",
    status: EstimateStatus.SENT,
    issuedDaysAgo: 6,
    lines: [
      { description: "Logo and brand guide", quantity: 1, unitPrice: 2200 },
      { description: "Cup print, 5,000 pcs", quantity: 5000, unitPrice: 0.32 },
      { description: "Menu boards", quantity: 3, unitPrice: 230 },
    ],
  },
  {
    key: "mauerpark-identity",
    partnerKey: "mauerpark",
    title: "Festival identity 2027",
    status: EstimateStatus.ACCEPTED,
    issuedDaysAgo: 40,
    lines: [
      {
        description: "Festival identity, fixed price",
        quantity: 1,
        unitPrice: 8500,
      },
    ],
  },
  {
    key: "brightway-flyers",
    partnerKey: "brightway",
    title: "Store opening flyers",
    status: EstimateStatus.DECLINED,
    issuedDaysAgo: 20,
    lines: [
      { description: "Flyer A5, 10,000 pcs", quantity: 10000, unitPrice: 0.23 },
    ],
  },
];

/** Bank lines nobody has explained yet. */
const UNMATCHED_BANK = [
  {
    key: "bank-fee",
    daysAgo: 9,
    amount: -12.9,
    description: "Account fee November",
    counterparty: "Spreeufer Bank",
  },
  {
    key: "card-adobe",
    daysAgo: 5,
    amount: -71.39,
    description: "Card payment Creative Cloud",
    counterparty: "Adobe Systems Software",
  },
  {
    key: "unknown-transfer",
    daysAgo: 2,
    amount: 250,
    description: "Transfer, reference 'Plakate Restbetrag'",
    counterparty: "K. Vogel",
  },
];

function daysAgo(days: number): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days),
  );
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function lineTotals(
  lines: DocLine[],
): ReturnType<typeof calculateInvoiceLine>[] {
  return lines.map((line) =>
    calculateInvoiceLine(
      { quantity: line.quantity, unitPrice: line.unitPrice, taxRate },
      LINE_SETTLEMENT_V1,
    ),
  );
}

function sum(values: number[]): number {
  return (
    Math.round(values.reduce((total, value) => total + value, 0) * 100) / 100
  );
}

export async function seedDemoHistory(logger: EndpointLogger): Promise<void> {
  const demo = await findDemoCompany();
  if (!demo) {
    return;
  }
  const { id: companyId, adminId } = demo;
  const markerId = demoRecordId(companyId, "history:invoice:theater-brochure");

  const saved = await withTransaction(
    logger,
    async (tx): Promise<boolean> => {
      if ((await lockLedgerCompany(tx, companyId))?.currency !== currency) {
        return false;
      }
      const [existing] = await tx
        .select({ id: paymentInvoices.id })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, markerId));
      if (existing) {
        return true;
      }

      // Monthly periods back to the oldest document, unless one already covers it.
      const today = daysAgo(0);
      for (let offset = -4; offset < 0; offset += 1) {
        const startDate = new Date(
          Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + offset, 1),
        );
        const endDate = new Date(
          Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + offset + 1, 0),
        );
        if (await findOpenPeriod(tx, companyId, startDate)) {
          continue;
        }
        const [overlap] = await tx
          .select({ id: accountingPeriods.id })
          .from(accountingPeriods)
          .where(
            and(
              eq(accountingPeriods.companyId, companyId),
              gte(accountingPeriods.endDate, startDate),
              lt(accountingPeriods.startDate, nextAccountingDay(endDate)),
            ),
          )
          .limit(1);
        if (overlap) {
          continue;
        }
        const monthKey = isoDay(startDate).slice(0, 7);
        await tx.insert(accountingPeriods).values({
          id: demoRecordId(companyId, `period:${monthKey}`),
          companyId,
          name: monthKey,
          startDate,
          endDate,
        });
      }

      const partnerKeys = [
        ...new Set([
          ...INVOICES.map((invoice) => invoice.partnerKey),
          ...QUOTES.map((quote) => quote.partnerKey),
        ]),
      ];
      const partners = await tx
        .select({
          id: contactPartners.id,
          name: contactPartners.name,
          email: contactPartners.email,
        })
        .from(contactPartners)
        .where(
          inArray(
            contactPartners.id,
            partnerKeys.map((key) => demoRecordId(companyId, `contact:${key}`)),
          ),
        );
      const partnerOf = (
        key: string,
      ): { id: string; name: string; email: string | null } | undefined =>
        partners.find(
          (partner) => partner.id === demoRecordId(companyId, `contact:${key}`),
        );
      const vendors = await tx
        .select()
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.companyId, companyId),
            eq(contactPartners.isVendor, true),
          ),
        );
      const accounts = await tx
        .select({ id: accountNodes.id, subtype: accountNodes.subtype })
        .from(accountNodes)
        .where(
          and(
            eq(accountNodes.companyId, companyId),
            inArray(accountNodes.subtype, [
              AccountSubtype.OPEX,
              AccountSubtype.COGS,
              AccountSubtype.BANK,
            ]),
            eq(accountNodes.isPostable, true),
            eq(accountNodes.isActive, true),
          ),
        )
        .orderBy(...automaticPostingAccountOrder(null));
      const opex = accounts.find((a) => a.subtype === AccountSubtype.OPEX);
      const cogs =
        accounts.find((a) => a.subtype === AccountSubtype.COGS) ?? opex;
      const bank = accounts.find((a) => a.subtype === AccountSubtype.BANK);
      if (!opex || !cogs || !bank || partners.length < partnerKeys.length) {
        return false;
      }

      const post = (
        sourceId: string,
        sourceType: Parameters<typeof postJournalEntry>[0]["sourceType"],
        description: string,
        date: Date,
        lines: Omit<AutoPostLine, "currency">[],
      ): Promise<string | null> =>
        postJournalEntry(
          {
            companyId,
            date,
            sourceType,
            sourceId,
            description,
            postedByUserId: adminId,
            logger,
            lines: lines.map((line) => ({ ...line, currency })),
          },
          tx,
        );

      const bankLineOf = async (entryId: string): Promise<string | null> => {
        const [line] = await tx
          .select({ id: journalEntryLines.id })
          .from(journalEntryLines)
          .where(
            and(
              eq(journalEntryLines.journalEntryId, entryId),
              eq(journalEntryLines.accountId, bank.id),
            ),
          )
          .limit(1);
        return line?.id ?? null;
      };

      const addBankLine = async (values: {
        key: string;
        date: Date;
        amount: number;
        description: string;
        counterparty: string;
        matchedJournalLineId: string | null;
      }): Promise<void> => {
        await tx
          .insert(bankStatementLines)
          .values({
            id: demoRecordId(companyId, `history:bank:${values.key}`),
            companyId,
            accountId: bank.id,
            transactionId: `demo-history-${values.key}`,
            bookedDate: isoDay(values.date),
            valueDate: isoDay(values.date),
            amount: values.amount.toFixed(4),
            currency,
            sourceFormat: "normalized",
            sourceFeed: "synthetic-demo",
            description: values.description,
            counterparty: values.counterparty,
            importedByUserId: adminId,
            matchedJournalLineId: values.matchedJournalLineId,
            matchKind: values.matchedJournalLineId ? "exact" : null,
            matchedByUserId: values.matchedJournalLineId ? adminId : null,
            matchedAt: values.matchedJournalLineId ? new Date() : null,
          })
          .onConflictDoNothing();
      };

      // Customer invoices
      for (const invoice of INVOICES) {
        const partner = partnerOf(invoice.partnerKey);
        if (!partner) {
          return false;
        }
        const id = demoRecordId(companyId, `history:invoice:${invoice.key}`);
        const issued = daysAgo(invoice.issuedDaysAgo);
        const due = daysAgo(invoice.issuedDaysAgo - invoice.termsDays);
        const number = `DEMO-INV-${isoDay(issued).slice(0, 7)}-${invoice.key.toUpperCase()}`;
        const lines = lineTotals(invoice.lines);
        const net = sum(lines.map((line) => line.lineTotal - line.taxAmount));
        const tax = sum(lines.map((line) => line.taxAmount));
        const gross = sum(lines.map((line) => line.lineTotal));
        const journalEntryId = await post(
          id,
          JournalSourceType.AR_INVOICE,
          number,
          issued,
          [
            {
              subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
              type: LineType.DEBIT,
              amount: gross,
            },
            {
              subtype: AccountSubtype.REVENUE_SERVICE,
              fallbackSubtype: AccountSubtype.REVENUE_SALES,
              type: LineType.CREDIT,
              amount: net,
            },
            {
              subtype: AccountSubtype.VAT_PAYABLE,
              type: LineType.CREDIT,
              amount: tax,
            },
          ],
        );
        if (!journalEntryId) {
          return tx.rollback();
        }
        const paidAt =
          invoice.paidAfter === null
            ? null
            : daysAgo(invoice.issuedDaysAgo - invoice.paidAfter);
        if (paidAt) {
          const receipt = await post(
            id,
            JournalSourceType.AR_PAYMENT,
            `Bank receipt for ${number}`,
            paidAt,
            [
              {
                subtype: AccountSubtype.BANK,
                accountNodeId: bank.id,
                type: LineType.DEBIT,
                amount: gross,
              },
              {
                subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
                type: LineType.CREDIT,
                amount: gross,
              },
            ],
          );
          if (!receipt) {
            return tx.rollback();
          }
          await addBankLine({
            key: `invoice:${invoice.key}`,
            date: paidAt,
            amount: gross,
            description: number,
            counterparty: partner.name,
            matchedJournalLineId: invoice.matched
              ? await bankLineOf(receipt)
              : null,
          });
        }
        await tx.insert(paymentInvoices).values({
          id,
          userId: adminId,
          companyId,
          partnerId: partner.id,
          providerInvoiceId: `${number}-${companyId}`,
          invoiceNumber: number,
          amount: gross.toFixed(2),
          currency,
          status: paidAt ? InvoiceStatus.PAID : InvoiceStatus.OPEN,
          journalEntryId,
          dueDate: due,
          paidAt,
          metadata: {
            customerName: partner.name,
            lineSettlement: LINE_SETTLEMENT_V1,
          },
          createdAt: issued,
          updatedAt: paidAt ?? issued,
        });
        await tx.insert(paymentInvoiceLines).values(
          lines.map((line, index) => ({
            ...line,
            invoiceId: id,
            description: invoice.lines[index]?.description ?? "",
          })),
        );
      }

      // Credit note for the misprinted menu cards
      {
        const original = INVOICES.find(
          (invoice) => invoice.key === CREDIT_NOTE.originalKey,
        );
        const partner = original ? partnerOf(original.partnerKey) : undefined;
        if (!original || !partner) {
          return false;
        }
        const id = demoRecordId(
          companyId,
          `history:invoice:${CREDIT_NOTE.key}`,
        );
        const issued = daysAgo(CREDIT_NOTE.issuedDaysAgo);
        const number = `CN-DEMO-${isoDay(issued).slice(0, 7)}-KIEZ-MENUS`;
        const [line] = lineTotals([CREDIT_NOTE.line]);
        if (!line) {
          return false;
        }
        const journalEntryId = await post(
          id,
          JournalSourceType.AR_INVOICE,
          number,
          issued,
          [
            {
              subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
              type: LineType.CREDIT,
              amount: line.lineTotal,
            },
            {
              subtype: AccountSubtype.REVENUE_SERVICE,
              fallbackSubtype: AccountSubtype.REVENUE_SALES,
              type: LineType.DEBIT,
              amount: sum([line.lineTotal - line.taxAmount]),
            },
            {
              subtype: AccountSubtype.VAT_PAYABLE,
              type: LineType.DEBIT,
              amount: line.taxAmount,
            },
          ],
        );
        if (!journalEntryId) {
          return tx.rollback();
        }
        await tx.insert(paymentInvoices).values({
          id,
          userId: adminId,
          companyId,
          partnerId: partner.id,
          providerInvoiceId: `${number}-${companyId}`,
          invoiceNumber: number,
          amount: (-line.lineTotal).toFixed(2),
          currency,
          status: InvoiceStatus.OPEN,
          journalEntryId,
          metadata: {
            customerName: partner.name,
            lineSettlement: LINE_SETTLEMENT_V1,
            originalInvoiceId: demoRecordId(
              companyId,
              `history:invoice:${original.key}`,
            ),
            reason: CREDIT_NOTE.reason,
          },
          createdAt: issued,
          updatedAt: issued,
        });
        await tx.insert(paymentInvoiceLines).values({
          ...line,
          invoiceId: id,
          description: CREDIT_NOTE.line.description,
          unitPrice: -line.unitPrice,
          taxAmount: -line.taxAmount,
          lineTotal: -line.lineTotal,
        });
      }

      // Supplier bills
      for (const bill of BILLS) {
        const vendor = vendors.find((v) => v.code === bill.vendorCode);
        if (!vendor) {
          return false;
        }
        const id = demoRecordId(companyId, `history:bill:${bill.key}`);
        const issued = daysAgo(bill.issuedDaysAgo);
        const due = daysAgo(bill.issuedDaysAgo - bill.termsDays);
        const account = bill.materials ? cogs : opex;
        const lines = lineTotals(bill.lines);
        const net = sum(lines.map((line) => line.lineTotal - line.taxAmount));
        const tax = sum(lines.map((line) => line.taxAmount));
        const gross = sum(lines.map((line) => line.lineTotal));
        const journalEntryId = await post(
          id,
          JournalSourceType.AP_BILL,
          `${vendor.name} ${bill.number}`,
          issued,
          [
            {
              subtype: bill.materials
                ? AccountSubtype.COGS
                : AccountSubtype.OPEX,
              accountNodeId: account.id,
              type: LineType.DEBIT,
              amount: net,
            },
            {
              subtype: AccountSubtype.VAT_RECEIVABLE,
              type: LineType.DEBIT,
              amount: tax,
            },
            {
              subtype: AccountSubtype.ACCOUNTS_PAYABLE,
              type: LineType.CREDIT,
              amount: gross,
            },
          ],
        );
        if (!journalEntryId) {
          return tx.rollback();
        }
        const paidAt =
          bill.paidAfter === null
            ? null
            : daysAgo(bill.issuedDaysAgo - bill.paidAfter);
        if (paidAt) {
          const payment = await post(
            id,
            JournalSourceType.AP_PAYMENT,
            `Bank payment for ${vendor.name} ${bill.number}`,
            paidAt,
            [
              {
                subtype: AccountSubtype.ACCOUNTS_PAYABLE,
                type: LineType.DEBIT,
                amount: gross,
              },
              {
                subtype: AccountSubtype.BANK,
                accountNodeId: bank.id,
                type: LineType.CREDIT,
                amount: gross,
              },
            ],
          );
          if (!payment) {
            return tx.rollback();
          }
          await addBankLine({
            key: `bill:${bill.key}`,
            date: paidAt,
            amount: -gross,
            description: bill.number,
            counterparty: vendor.name,
            matchedJournalLineId: bill.matched
              ? await bankLineOf(payment)
              : null,
          });
        }
        await tx.insert(paymentBills).values({
          id,
          companyId,
          supplierName: vendor.name,
          supplierVatNumber: vendor.vatNumber,
          vendorId: vendor.id,
          billNumber: bill.number,
          billDate: issued,
          dueDate: due,
          currency,
          status: paidAt ? BillStatus.PAID : BillStatus.APPROVED,
          subtotal: net,
          taxAmount: tax,
          total: gross,
          journalEntryId,
          paidAt,
          metadata: {
            vendorId: vendor.id,
            lineSettlement: LINE_SETTLEMENT_V1,
          },
          createdAt: issued,
          updatedAt: paidAt ?? issued,
        });
        await tx.insert(paymentBillLines).values(
          lines.map((line, index) => ({
            ...line,
            billId: id,
            description: bill.lines[index]?.description ?? "",
            expenseAccountId: account.id,
          })),
        );
      }

      // Quotes
      for (const quote of QUOTES) {
        const partner = partnerOf(quote.partnerKey);
        if (!partner) {
          return false;
        }
        const id = demoRecordId(companyId, `history:quote:${quote.key}`);
        const issued = daysAgo(quote.issuedDaysAgo);
        const lines = lineTotals(quote.lines);
        const sent = quote.status !== EstimateStatus.DRAFT;
        await tx.insert(paymentEstimates).values({
          id,
          companyId,
          estimateNumber: `DEMO-Q-${quote.key.toUpperCase()}`,
          status: quote.status,
          title: quote.title,
          partnerId: partner.id,
          customerName: partner.name,
          customerEmail: partner.email,
          validUntil: daysAgo(quote.issuedDaysAgo - 30),
          sentAt: sent ? issued : null,
          acceptedAt:
            quote.status === EstimateStatus.ACCEPTED
              ? daysAgo(quote.issuedDaysAgo - 8)
              : null,
          declinedAt:
            quote.status === EstimateStatus.DECLINED
              ? daysAgo(quote.issuedDaysAgo - 8)
              : null,
          currency,
          subtotal: sum(lines.map((line) => line.lineTotal - line.taxAmount)),
          taxAmount: sum(lines.map((line) => line.taxAmount)),
          total: sum(lines.map((line) => line.lineTotal)),
          createdAt: issued,
          updatedAt: issued,
        });
        await tx.insert(paymentEstimateLines).values(
          lines.map((line, index) => ({
            ...line,
            estimateId: id,
            description: quote.lines[index]?.description ?? "",
          })),
        );
      }

      for (const line of UNMATCHED_BANK) {
        await addBankLine({
          key: line.key,
          date: daysAgo(line.daysAgo),
          amount: line.amount,
          description: line.description,
          counterparty: line.counterparty,
          matchedJournalLineId: null,
        });
      }
      return true;
    },
    () => false,
  );
  if (!saved) {
    logger.warn(
      "ERP demo history requires EUR, the demo contacts and vendors, and open posting periods",
      { companyId },
    );
  }
}
