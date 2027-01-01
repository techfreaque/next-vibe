import "server-only";

import {
  and,
  asc,
  eq,
  gt,
  gte,
  inArray,
  isNull,
  lt,
  ne,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { db } from "next-vibe/database";
import type { z } from "zod";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { readableEntryText } from "@/chart-of-accounts/journal/shared/entry-text";
import { companies } from "@/companies/db";
import {
  getBillPaymentsSubquery,
  getInvoiceOpenBalanceParts,
} from "@/finance/document-balance";
import {
  loadBillCredits,
  loadSupplierTermLines,
} from "@/payment/bill/shared/discount";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import { getCountryProfile } from "@/tax/compliance/profiles";

import {
  bankAccountReconciliationSettings,
  bankStatementLines,
  bankStatementLineSplits,
} from "../db";
import { fitsLine, type MatchReason } from "../shared/evidence";
import type {
  bankCandidateSchema,
  bankDocumentCandidateSchema,
  bankLineHintSchema,
} from "../shared/schemas";
import {
  dateDistanceDays,
  discountKeptByLine,
  findSwitchedOffAccount,
} from "./engine";
import { getBankPaymentBasis } from "./payment-basis";
import { bankUnits, planBankMatch } from "./plan";

/**
 * What a bank line may pay for: bookings and open documents, the strongest
 * evidence first. The list and the page of a line read the same answer.
 */

type Client = Pick<typeof db, "select">;
type BankLine = typeof bankStatementLines.$inferSelect;
type Settings = typeof bankAccountReconciliationSettings.$inferSelect;
type JournalCandidate = z.infer<typeof bankCandidateSchema>;
type DocumentCandidate = z.infer<typeof bankDocumentCandidateSchema> & {
  reasons: MatchReason[];
};
interface Company {
  id: string;
  currency: string | null;
  country: string | null;
}
/** More than anybody reads through; the strongest come first. */
const MAX_DOCUMENTS = 60;

function comparable(value: string | null | undefined): string {
  return (value ?? "")
    .normalize("NFKC")
    .toUpperCase()
    .replaceAll(/\s+/gu, " ")
    .trim();
}

/** The evidence behind a proposed match, in the order the owner reads it. */
function matchReasons(input: {
  amount: boolean;
  dayDistance?: number;
  lineTexts: (string | null | undefined)[];
  candidateTexts: (string | null | undefined)[];
  reference?: string | null;
}): MatchReason[] {
  const lineTexts = input.lineTexts
    .map(comparable)
    .filter((v) => v.length >= 3);
  const candidateTexts = input.candidateTexts
    .map(comparable)
    .filter((v) => v.length >= 3);
  const reference = comparable(input.reference);
  const reasons: MatchReason[] = [];
  if (
    reference.length >= 3 &&
    lineTexts.some((text) => text.includes(reference))
  ) {
    reasons.push("reference");
  }
  if (input.amount) {
    reasons.push("amount");
  }
  if (input.dayDistance !== undefined && input.dayDistance <= 3) {
    reasons.push("date");
  }
  if (
    lineTexts.some((text) =>
      candidateTexts.some(
        (candidate) => text.includes(candidate) || candidate.includes(text),
      ),
    )
  ) {
    reasons.push("counterparty");
  }
  return reasons;
}

function reasonScore(
  reasons: readonly MatchReason[],
  invoice: boolean,
  incoming: boolean,
): number {
  const weights: Record<MatchReason, number> = {
    reference: 50,
    amount: 40,
    counterparty: 20,
    date: 10,
  };
  return (
    reasons.reduce((sum, reason) => sum + weights[reason], 0) +
    (invoice === incoming ? 15 : 0)
  );
}

/** What a booking needs to be this bank line; `exact` also compares the amount. */
export function matchingCriteria(
  bankLine: Pick<
    typeof bankStatementLines.$inferSelect,
    "companyId" | "accountId" | "amount" | "currency"
  >,
  exact = true,
): SQL | undefined {
  return and(
    eq(journalEntries.companyId, bankLine.companyId),
    eq(journalEntries.status, JournalEntryStatus.POSTED),
    ne(journalEntries.sourceType, JournalSourceType.BANK_RECONCILIATION),
    isNull(journalEntries.reversedById),
    eq(journalEntryLines.accountId, bankLine.accountId),
    eq(journalEntryLines.currency, bankLine.currency),
    inArray(journalEntryLines.type, [LineType.DEBIT, LineType.CREDIT]),
    gt(journalEntryLines.amount, 0),
    exact
      ? sql`(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end) = ${bankLine.amount}::numeric`
      : undefined,
  );
}

async function findJournalCandidates(
  client: Client,
  line: BankLine,
  company: Company,
  settings: Settings | undefined,
  locale: CountryLanguage,
): Promise<JournalCandidate[]> {
  const withAdjustments =
    settings &&
    company?.currency === line.currency &&
    (settings.foreignCurrency || (settings.feeAccountId && line.feeAmount));
  const interval = (settings?.maxDateDistanceDays ?? 0) * 86_400_000;
  const booked = new Date(line.bookedDate).getTime();
  const candidates = await client
    .select({
      id: journalEntryLines.id,
      entryNumber: journalEntries.entryNumber,
      description: sql<string>`coalesce(${journalEntryLines.description}, ${journalEntries.description})`,
      journalDate: journalEntries.date,
      sign: journalEntryLines.type,
      amount: journalEntryLines.amount,
      sourceId: journalEntries.sourceId,
      sourceType: journalEntries.sourceType,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .leftJoin(
      bankStatementLines,
      eq(bankStatementLines.matchedJournalLineId, journalEntryLines.id),
    )
    .leftJoin(
      bankStatementLineSplits,
      eq(bankStatementLineSplits.journalLineId, journalEntryLines.id),
    )
    .where(
      and(
        matchingCriteria(line, false),
        isNull(bankStatementLines.id),
        isNull(bankStatementLineSplits.id),
        or(
          matchingCriteria(line),
          withAdjustments
            ? and(
                inArray(journalEntries.sourceType, [
                  JournalSourceType.AR_PAYMENT,
                  JournalSourceType.AP_PAYMENT,
                ]),
                gte(journalEntries.date, new Date(booked - interval)),
                lt(
                  journalEntries.date,
                  new Date(booked + interval + 86_400_000),
                ),
              )
            : undefined,
        ),
      ),
    )
    .orderBy(
      sql`abs((case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end) - ${line.amount}::numeric)`,
      sql`abs(${journalEntries.date}::date - ${line.bookedDate}::date)`,
      asc(journalEntries.date),
      asc(journalEntryLines.id),
    )
    .limit(50);
  const matched = await Promise.all(
    candidates.map(async (candidate) => {
      const carrying = `${candidate.sign === LineType.CREDIT ? "-" : ""}${candidate.amount.toFixed(4)}`;
      const document =
        carrying !== line.amount && withAdjustments
          ? await getBankPaymentBasis(client, line.companyId, candidate)
          : undefined;
      const plan = planBankMatch({
        ...line,
        carrying,
        booked: line.amount,
        carryingDate: candidate.journalDate,
        settings,
        document,
      });
      const dayDistance = Math.round(
        dateDistanceDays(line.bookedDate, candidate.journalDate),
      );
      return plan
        ? {
            id: candidate.id,
            entryNumber: candidate.entryNumber,
            description:
              candidate.description &&
              readableEntryText(candidate.description, locale),
            journalDate: candidate.journalDate,
            kind: plan.kind,
            fee: Number(plan.fee) / 10_000,
            fx: Number(plan.fx) / 10_000,
            dayDistance,
            reasons: matchReasons({
              amount: carrying === line.amount,
              dayDistance,
              lineTexts: [line.counterparty, line.description],
              candidateTexts: [candidate.description],
            }),
          }
        : null;
    }),
  );
  return matched.filter((row) => row !== null);
}

/** The open documents in one currency, ready to be compared with lines. */
async function loadDocumentsFor(
  client: Client,
  company: Company,
  currency: string,
): Promise<(line: BankLine) => DocumentCandidate[]> {
  const balanceParts = getInvoiceOpenBalanceParts(client, company.id, currency);
  const openInvoices = await client
    .select({
      id: paymentInvoices.id,
      invoiceNumber: paymentInvoices.invoiceNumber,
      providerInvoiceId: paymentInvoices.providerInvoiceId,
      currency: paymentInvoices.currency,
      dueDate: paymentInvoices.dueDate,
      metadata: paymentInvoices.metadata,
      openAmount: balanceParts.openAmount,
    })
    .from(paymentInvoices)
    .leftJoin(balanceParts.payments, balanceParts.paymentJoin)
    .leftJoin(balanceParts.credits, balanceParts.creditJoin)
    .where(
      and(
        eq(paymentInvoices.companyId, company.id),
        eq(paymentInvoices.status, InvoiceStatus.OPEN),
        sql`${paymentInvoices.currency} = ${currency}`,
      ),
    );
  // Approved bills only (they carry the AP liability), offered at what
  // partial payments, splits and credit notes left open.
  const billPayments = getBillPaymentsSubquery(client, company.id, currency);
  const openBills = await client
    .select({
      id: paymentBills.id,
      billNumber: paymentBills.billNumber,
      supplierName: paymentBills.supplierName,
      vendorId: paymentBills.vendorId,
      billDate: paymentBills.billDate,
      total: paymentBills.total,
      paid: sql<string>`coalesce(${billPayments.paid}, 0)`,
      currency: paymentBills.currency,
      dueDate: paymentBills.dueDate,
    })
    .from(paymentBills)
    .leftJoin(billPayments, sql`${billPayments.billId} = ${paymentBills.id}`)
    .where(
      and(
        eq(paymentBills.companyId, company.id),
        eq(paymentBills.status, BillStatus.APPROVED),
        sql`${paymentBills.currency} = ${currency}`,
      ),
    );
  const supplierTerms = await loadSupplierTermLines(
    client,
    company.id,
    openBills.map(({ vendorId }) => vendorId),
  );
  const billCredits = await loadBillCredits(
    client,
    company.id,
    openBills.map(({ id }) => id),
  );
  const closedDiscountAccount = await findSwitchedOffAccount(
    client,
    company.id,
    "discount",
    getCountryProfile(company.country).discountReceivedAccount,
  );

  return (line) => {
    const candidates: DocumentCandidate[] = [];
    const lineUnits = bankUnits(line.amount);
    for (const inv of openInvoices) {
      const openCents = Math.round(Number(inv.openAmount) * 100);
      if (openCents <= 0) {
        continue;
      }
      const customerName =
        typeof inv.metadata === "object" &&
        inv.metadata !== null &&
        "customerName" in inv.metadata &&
        typeof inv.metadata.customerName === "string"
          ? inv.metadata.customerName
          : "";
      const documentNumber = inv.invoiceNumber ?? inv.providerInvoiceId;
      candidates.push({
        id: inv.id,
        documentType: "invoice",
        documentNumber,
        counterpartyName: customerName,
        openAmount: (openCents / 100).toFixed(4),
        currency: inv.currency,
        dueDate: inv.dueDate?.toISOString().slice(0, 10) ?? null,
        reasons: matchReasons({
          amount: lineUnits === BigInt(openCents) * BigInt(100),
          dayDistance: inv.dueDate
            ? dateDistanceDays(line.bookedDate, inv.dueDate)
            : undefined,
          lineTexts: [line.counterparty, line.description],
          candidateTexts: [customerName],
          reference: documentNumber,
        }),
      });
    }

    for (const row of openBills) {
      const open =
        Math.round(row.total * 10_000) - Math.round(Number(row.paid) * 10_000);
      if (open <= 0) {
        continue;
      }
      const bill = { ...row, total: open / 10_000 };
      const kept = discountKeptByLine(
        line,
        row,
        open,
        supplierTerms,
        billCredits,
      );
      const reasonsFor = (amount: boolean): MatchReason[] =>
        matchReasons({
          amount,
          dayDistance: bill.dueDate
            ? dateDistanceDays(line.bookedDate, bill.dueDate)
            : undefined,
          lineTexts: [line.counterparty, line.description],
          candidateTexts: [bill.supplierName],
          reference: bill.billNumber,
        });
      const plain = reasonsFor(lineUnits === -BigInt(open));
      const discounted =
        kept.full || (kept.cents > 0 && plain.includes("reference"));
      candidates.push({
        id: bill.id,
        documentType: "bill",
        documentNumber: bill.billNumber ?? bill.id,
        counterpartyName: bill.supplierName ?? "",
        openAmount: bill.total.toFixed(4),
        currency: bill.currency,
        dueDate: bill.dueDate?.toISOString().slice(0, 10) ?? null,
        reasons: discounted ? reasonsFor(true) : plain,
        discount: discounted ? kept.cents / 100 : undefined,
        blockedAccount: discounted ? closedDiscountAccount : undefined,
      });
    }
    // Strongest evidence first: the row the reconciliation screen preselects.
    const incoming = Number(line.amount) > 0;
    candidates.sort(
      (left, right) =>
        reasonScore(right.reasons, right.documentType === "invoice", incoming) -
        reasonScore(left.reasons, left.documentType === "invoice", incoming),
    );

    return candidates.slice(0, MAX_DOCUMENTS);
  };
}

export interface LineCandidates {
  matches: JournalCandidate[];
  documentCandidates: DocumentCandidate[];
}

/** For lines of one company, by line. Settled lines have none. */
export async function findLineCandidates(
  client: Client,
  lines: readonly BankLine[],
  locale: CountryLanguage,
): Promise<Map<string, LineCandidates>> {
  const open = lines.filter(
    (line) => !line.matchedJournalLineId && !line.matchedAt,
  );
  const [first] = open;
  const [company] = first
    ? await client
        .select({
          id: companies.id,
          currency: companies.currency,
          country: companies.country,
        })
        .from(companies)
        .where(eq(companies.id, first.companyId))
    : [];
  if (!company) {
    return new Map();
  }
  const settings = await client
    .select()
    .from(bankAccountReconciliationSettings)
    .where(eq(bankAccountReconciliationSettings.companyId, company.id));
  const documents = new Map(
    await Promise.all(
      [...new Set(open.map(({ currency }) => currency))].map(
        async (currency) =>
          [
            currency,
            await loadDocumentsFor(client, company, currency),
          ] as const,
      ),
    ),
  );
  return new Map(
    await Promise.all(
      open.map(
        async (line) =>
          [
            line.id,
            {
              matches: await findJournalCandidates(
                client,
                line,
                company,
                settings.find(({ accountId }) => accountId === line.accountId),
                locale,
              ),
              documentCandidates: documents.get(line.currency)?.(line) ?? [],
            },
          ] as const,
      ),
    ),
  );
}

/** What the page of a line opens with, for the list. */
export function firstCandidate({
  matches: [match],
  documentCandidates,
}: LineCandidates): z.infer<typeof bankLineHintSchema> | undefined {
  if (match) {
    return {
      targetType: "journal_line",
      target: match.description || match.entryNumber,
      reasons: match.reasons ?? [],
    };
  }
  const open = documentCandidates.find(({ reasons }) => fitsLine(reasons));
  return (
    open && {
      targetType: open.documentType,
      target: open.documentNumber,
      reasons: open.reasons,
    }
  );
}
