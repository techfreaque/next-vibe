import "server-only";

import { db } from "next-vibe/database";

import {
  AccountSubtype,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { TaxCalculator } from "@/tax/calculator";
import { VatTreatment } from "@/tax/compliance/enum";
import { vatIdCountry } from "@/tax/compliance/identifiers";
import { readLegalSnapshot } from "@/tax/compliance/legal-snapshot";
import {
  type CountryProfile,
  getCountryProfile,
  vatRatesOn,
} from "@/tax/compliance/profiles";
import {
  readSaleVat,
  type SaleVatRecord,
} from "@/tax/compliance/sale-vat-record";
import {
  calculateSettledTaxLine,
  getLineSettlementPolicy,
} from "@/tax/line-settlement";
import { CompanyTaxRegime } from "@/tax/regime/enum";
import { reverseChargeDecision } from "@/tax/regime/reverse-charge";

import {
  billChargeEvidence,
  billTaxSnapshot,
  invoiceHistory,
  loadVatEvidence,
  supplierCreditSnapshot,
  type VatEvidence,
} from "./reconciliation-evidence";
import type { VatFinding, VatReconciliation } from "./reconciliation-schema";

type Invoice = NonNullable<ReturnType<VatEvidence["invoices"]["get"]>>;
type Bill = NonNullable<ReturnType<VatEvidence["bills"]["get"]>>;
type ExpenseReport = NonNullable<
  ReturnType<VatEvidence["expenseReports"]["get"]>
>;
type SupplierCredit = NonNullable<
  ReturnType<VatEvidence["supplierCreditNotes"]["get"]>
>;
type Entry = VatEvidence["entries"][number];
type Leg = NonNullable<ReturnType<VatEvidence["legs"]["get"]>>[number];
type DocumentLine = Pick<
  NonNullable<ReturnType<VatEvidence["invoiceLines"]["get"]>>[number],
  | "id"
  | "description"
  | "quantity"
  | "unitPrice"
  | "taxRate"
  | "taxAmount"
  | "lineTotal"
>;
type FindingContext = Pick<
  VatFinding,
  | "source"
  | "sourceId"
  | "reference"
  | "journalEntryId"
  | "reversal"
  | "date"
  | "taxDate"
>;
type AddFinding = (
  reason: VatFinding["reason"],
  detail?: Partial<VatFinding>,
) => void;
type TaxLeg = { kind: "input" | "output"; currency: string; units: number };

const units = (amount: number): number => Math.round(amount * 10_000);
const cents = (amount: number): number =>
  Math.sign(amount) * Math.round(Math.abs(units(amount)) / 100) * 100;
const day = (date: Date): string => date.toISOString().slice(0, 10);

function datedRate(
  profile: CountryProfile,
  date: string,
  rate: number,
): number | undefined {
  return vatRatesOn(profile, new Date(date)).find(
    (candidate) => units(candidate.rate) === units(rate),
  )?.rate;
}

function reviewLines(params: {
  lines: DocumentLine[];
  rateFor: (line: DocumentLine) => number | undefined;
  allowNegative: boolean;
  centSettlement: boolean;
  recurring: boolean;
  currency: string;
  add: AddFinding;
}): { expected: number | null; recorded: number; gross: number } {
  let expected: number | null = 0;
  let recorded = 0;
  let gross = 0;
  if (!params.lines.length) {
    params.add("missingLines");
    return { expected: null, recorded, gross };
  }
  for (const [index, line] of params.lines.entries()) {
    const detail = {
      lineId: line.id,
      lineNumber: index + 1,
      description: line.description,
      rate: line.taxRate,
      currency: params.currency,
    };
    recorded += units(line.taxAmount);
    gross += units(line.lineTotal);
    if (
      line.quantity <= 0 ||
      (params.allowNegative ? line.unitPrice > 0 : line.unitPrice < 0)
    ) {
      params.add("missingHistory", detail);
      expected = null;
      continue;
    }
    const rate = params.rateFor(line);
    const usableRate = rate ?? line.taxRate;
    if (rate === undefined) {
      params.add("unresolvedRate", detail);
      expected = null;
    }
    if (usableRate < 0 || usableRate > 1) {
      continue;
    }
    const calculated = params.centSettlement
      ? calculateSettledTaxLine({ ...line, taxRate: usableRate })
      : TaxCalculator.calculateLineItemTax({ ...line, taxRate: usableRate });
    const recurringBase =
      Math.round(line.quantity * Math.abs(line.unitPrice) * 100) / 100;
    const sign = Math.sign(line.unitPrice);
    const tax = params.recurring
      ? Math.round(recurringBase * usableRate * 100) * 100 * sign
      : units(calculated.taxAmount);
    if (expected !== null) {
      expected += tax;
    }
    if (tax !== units(line.taxAmount)) {
      params.add("sourceAmount", {
        ...detail,
        rate: usableRate,
        kind: "source",
        expected: tax / 10_000,
        actual: line.taxAmount,
      });
    }
    const base = params.recurring
      ? recurringBase * sign
      : "netAmount" in calculated
        ? calculated.netAmount
        : calculated.taxableAmount;
    if (units(base) !== units(line.lineTotal) - units(line.taxAmount)) {
      params.add("sourceTotals", detail);
    }
  }
  return { expected, recorded, gross };
}

/**
 * A platform sale has a fixed price with the VAT inside, so its tax follows
 * from the gross and not from a rounded net. A partial refund takes back its
 * share of the original tax, which can differ from that by one cent.
 */
function includedVatLegs(
  invoice: Invoice,
  record: SaleVatRecord,
  credit: boolean,
  companyProfile: CountryProfile,
  taxDate: string,
  evidence: VatEvidence,
  add: AddFinding,
): TaxLeg[] {
  const lines = evidence.invoiceLines.get(invoice.id) ?? [];
  if (!lines.length) {
    add("missingLines");
    return [];
  }
  const rateProfile =
    record.treatment === VatTreatment.EU_OSS
      ? getCountryProfile(record.taxCountry)
      : companyProfile;
  if (record.rate !== 0 && !datedRate(rateProfile, taxDate, record.rate)) {
    add("unresolvedRate", { rate: record.rate });
  }
  const gross = lines.reduce((sum, line) => sum + units(line.lineTotal), 0);
  const recorded = lines.reduce((sum, line) => sum + units(line.taxAmount), 0);
  if (cents(gross / 10_000) !== units(Number(invoice.amount))) {
    add("sourceTotals");
  }
  const calculated = cents((gross * record.rate) / (1 + record.rate) / 10_000);
  const matches = Math.abs(calculated - recorded) <= (credit ? 100 : 0);
  if (!matches) {
    add("sourceAmount", {
      kind: "source",
      rate: record.rate,
      expected: calculated / 10_000,
      actual: recorded / 10_000,
      currency: invoice.currency,
    });
  }
  return [
    {
      kind: "output",
      currency: invoice.currency,
      units: matches ? recorded : calculated,
    },
  ];
}

function invoiceLegs(
  invoice: Invoice,
  credit: boolean,
  companyProfile: CountryProfile,
  taxDate: string,
  evidence: VatEvidence,
  add: AddFinding,
): TaxLeg[] {
  const saleVat = readSaleVat(invoice.metadata);
  // A restated sale keeps the document as issued: its VAT is in the entry of
  // the scheme change, not in its own posting.
  if (saleVat && !saleVat.restated) {
    return includedVatLegs(
      invoice,
      saleVat,
      credit,
      companyProfile,
      taxDate,
      evidence,
      add,
    );
  }
  const history = invoiceHistory.safeParse(invoice.metadata).data;
  const original =
    credit && history?.originalInvoiceId
      ? evidence.originalInvoices.get(history.originalInvoiceId)
      : undefined;
  const originalUsable =
    original &&
    original.id !== invoice.id &&
    original.currency === invoice.currency &&
    !original.providerInvoiceId.startsWith("CN-");
  const sourceMetadata =
    credit && originalUsable ? original.metadata : invoice.metadata;
  const legal =
    credit && !originalUsable ? null : readLegalSnapshot(sourceMetadata);
  const profile = legal ? getCountryProfile(legal.country) : undefined;
  const regime = profile?.regimes.find((code) => code === legal?.regime);
  const treatment =
    regime &&
    legal &&
    profile?.invoice.treatments[regime]?.includes(legal.treatment)
      ? legal.treatment
      : undefined;
  // Documents issued before legal snapshots existed still follow the regime
  // the company had elected on their date. Every regime other than STANDARD
  // (small business, non-payer) charges no VAT, so 0% is the only valid rate.
  const elected = legal
    ? undefined
    : evidence.elections.findLast(({ from }) => from <= taxDate)?.regime;
  const exemptByElection =
    elected !== undefined &&
    elected !== CompanyTaxRegime.STANDARD &&
    companyProfile.country !== "XX" &&
    companyProfile.regimes.includes(elected);
  if (
    !exemptByElection &&
    (!legal || !regime || !treatment || profile?.country === "XX")
  ) {
    add("missingHistory");
  }
  const zeroTax =
    exemptByElection ||
    (treatment !== undefined &&
      (treatment !== VatTreatment.DOMESTIC ||
        regime !== CompanyTaxRegime.STANDARD));
  const originalRates = new Set(
    (originalUsable ? (evidence.invoiceLines.get(original.id) ?? []) : []).map(
      ({ taxRate }) => taxRate,
    ),
  );
  const totals = reviewLines({
    lines: evidence.invoiceLines.get(invoice.id) ?? [],
    rateFor: (line) => {
      if (zeroTax) {
        if (line.taxRate !== 0) {
          add("unresolvedRate", {
            lineId: line.id,
            description: line.description,
            rate: line.taxRate,
          });
        }
        return 0;
      }
      if (!legal || !profile || profile.country === "XX" || !treatment) {
        return undefined;
      }
      if (credit) {
        // Legacy credits may store percentage points. Resolve using the linked
        // original's rates, independently of the amount being audited.
        const rates = [...new Set([line.taxRate, line.taxRate / 100])].filter(
          (rate) => originalRates.has(rate),
        );
        const rate = rates.length === 1 ? rates[0] : undefined;
        return rate && datedRate(profile, legal.supplyDate, rate);
      }
      return line.taxRate > 0
        ? datedRate(profile, legal.supplyDate, line.taxRate)
        : undefined;
    },
    allowNegative: credit,
    centSettlement: Boolean(
      getLineSettlementPolicy(invoice.currency, sourceMetadata),
    ),
    recurring: Boolean(
      invoiceHistory.safeParse(sourceMetadata).data?.recurringScheduleId,
    ),
    currency: invoice.currency,
    add,
  });
  if (cents(totals.gross / 10_000) !== units(Number(invoice.amount))) {
    add("sourceTotals");
  }
  if (!evidence.invoiceLines.has(invoice.id)) {
    return [];
  }
  return [
    {
      kind: "output",
      currency: invoice.currency,
      units: cents((totals.expected ?? totals.recorded) / 10_000),
    },
  ];
}

function billLegs(
  bill: Bill,
  companyProfile: CountryProfile,
  evidence: VatEvidence,
  add: AddFinding,
): TaxLeg[] {
  const snapshot = billTaxSnapshot.safeParse(bill.metadata).data;
  const taxDate = day(bill.billDate);
  const regime =
    evidence.elections.findLast(({ from }) => from <= taxDate)?.regime ??
    CompanyTaxRegime.STANDARD;
  const supplierProfile = getCountryProfile(
    vatIdCountry(bill.supplierVatNumber),
  );
  const lines = evidence.billLines.get(bill.id) ?? [];
  const totals = reviewLines({
    lines,
    rateFor: (line) => {
      if (line.taxRate === 0) {
        return 0;
      }
      return supplierProfile.country === "XX"
        ? undefined
        : datedRate(supplierProfile, taxDate, line.taxRate);
    },
    allowNegative: false,
    centSettlement: Boolean(
      getLineSettlementPolicy(bill.currency, bill.metadata),
    ),
    recurring: false,
    currency: bill.currency,
    add,
  });
  if (
    totals.gross !== units(bill.total) ||
    totals.recorded !== units(bill.taxAmount) ||
    totals.gross - totals.recorded !== units(bill.subtotal)
  ) {
    add("sourceTotals");
  }
  const compatibleRegime = companyProfile.regimes.includes(regime);
  if (
    !compatibleRegime ||
    (snapshot?.inputVatDeductible === true &&
      (regime !== CompanyTaxRegime.STANDARD ||
        (supplierProfile.country !== companyProfile.country &&
          (bill.taxAmount !== 0 || totals.recorded !== 0))))
  ) {
    add("missingHistory");
  }
  const charge = snapshot?.reverseCharge;
  if (!charge) {
    const chargeEvidence = billChargeEvidence.safeParse(bill.metadata).data
      ?.reverseCharge;
    if (chargeEvidence !== null && chargeEvidence !== undefined) {
      add("reverseCharge");
      return [];
    }
    if (
      snapshot?.inputVatDeductible === undefined &&
      (bill.taxAmount !== 0 || totals.recorded !== 0)
    ) {
      add("missingHistory");
      return [];
    }
    if (snapshot?.inputVatDeductible && !lines.length) {
      return [];
    }
    return [
      {
        kind: "input",
        currency: bill.currency,
        units: snapshot?.inputVatDeductible
          ? (totals.expected ?? units(bill.taxAmount))
          : 0,
      },
      { kind: "output", currency: bill.currency, units: 0 },
    ];
  }
  if (
    !charge.taxDate ||
    !charge.scope ||
    !compatibleRegime ||
    companyProfile.country === "XX" ||
    !datedRate(companyProfile, charge.taxDate, charge.ratePercent / 100)
  ) {
    add("reverseCharge");
    return [];
  }
  const original = reverseChargeDecision(
    charge.base,
    charge.ratePercent,
    bill.subtotal,
  );
  const eurBase =
    charge.eurBase ?? (bill.currency === "EUR" ? charge.base : undefined);
  const posted = reverseChargeDecision(
    eurBase,
    charge.ratePercent,
    eurBase ?? 0,
  );
  if (
    !original ||
    !posted ||
    !lines.length ||
    (bill.currency === "EUR" && eurBase !== charge.base) ||
    (bill.currency !== "EUR" && charge.eurAmount === undefined) ||
    snapshot.inputVatDeductible === undefined
  ) {
    add("reverseCharge");
    return [];
  }
  const actualEur = charge.eurAmount ?? charge.amount;
  if (units(charge.amount) !== units(original.amount)) {
    add("sourceAmount", {
      kind: "source",
      expected: original.amount,
      actual: charge.amount,
      currency: bill.currency,
    });
  }
  if (
    (bill.currency !== "EUR" || charge.eurAmount !== undefined) &&
    units(actualEur) !== units(posted.amount)
  ) {
    add("sourceAmount", {
      kind: "source",
      expected: posted.amount,
      actual: actualEur,
      currency: "EUR",
    });
  }
  const expected: TaxLeg[] = [
    { kind: "output", currency: "EUR", units: units(posted.amount) },
  ];
  if (bill.currency === "EUR") {
    expected.push({
      kind: "input",
      currency: "EUR",
      units: snapshot.inputVatDeductible
        ? (totals.expected ?? totals.recorded) + units(posted.amount)
        : 0,
    });
  } else {
    expected.push(
      {
        kind: "input",
        currency: "EUR",
        units: snapshot.inputVatDeductible ? units(posted.amount) : 0,
      },
      {
        kind: "input",
        currency: bill.currency,
        units: snapshot.inputVatDeductible
          ? (totals.expected ?? totals.recorded)
          : 0,
      },
    );
  }
  return expected;
}

/**
 * Expense report: the receipt VAT is input VAT when the company deducts
 * (standard regime on the posting date) and the receipts are in its own
 * currency; otherwise it stays in the expense and no VAT leg is expected.
 */
function expenseLegs(
  report: ExpenseReport,
  entryDate: string,
  companyProfile: CountryProfile,
  evidence: VatEvidence,
  add: AddFinding,
): TaxLeg[] {
  const regime =
    evidence.elections.findLast(({ from }) => from <= entryDate)?.regime ??
    CompanyTaxRegime.STANDARD;
  if (!companyProfile.regimes.includes(regime)) {
    add("missingHistory");
  }
  const domestic =
    !evidence.companyCurrency || evidence.companyCurrency === report.currency;
  const deductible = regime === CompanyTaxRegime.STANDARD && domestic;
  return [
    {
      kind: "input",
      currency: report.currency,
      units: deductible ? units(Number(report.taxAmount)) : 0,
    },
    { kind: "output", currency: report.currency, units: 0 },
  ];
}

/**
 * Supplier credit note: it takes back input VAT the bill deducted (the
 * note's line VAT, when the bill's VAT was deductible) and inverts the
 * credited share of a reverse charge: output VAT down, and input VAT down
 * by the same amount when it was deductible. Both sides in EUR like the
 * bill's reverse-charge legs.
 */
function supplierCreditLegs(note: SupplierCredit, add: AddFinding): TaxLeg[] {
  const snapshot = supplierCreditSnapshot.safeParse(note.metadata).data;
  if (snapshot?.inputVatDeductible === undefined) {
    if (note.taxAmount !== 0 || snapshot?.reverseCharge) {
      add("missingHistory");
      return [];
    }
  }
  const deductible = snapshot?.inputVatDeductible === true;
  const expected: TaxLeg[] = [
    {
      kind: "input",
      currency: note.currency,
      units: deductible ? -units(note.taxAmount) : 0,
    },
    { kind: "output", currency: note.currency, units: 0 },
  ];
  const charge = snapshot?.reverseCharge;
  if (charge && charge.eurAmount !== 0) {
    expected.push(
      { kind: "output", currency: "EUR", units: -units(charge.eurAmount) },
      {
        kind: "input",
        currency: "EUR",
        units: deductible ? -units(charge.eurAmount) : 0,
      },
    );
  }
  return expected;
}

function journalTaxLegs(legs: Leg[]): TaxLeg[] {
  return legs.flatMap<TaxLeg>((leg) => {
    if (leg.subtype === AccountSubtype.VAT_RECEIVABLE) {
      return [
        {
          kind: "input",
          currency: leg.currency,
          units: units(leg.amount) * (leg.type === LineType.DEBIT ? 1 : -1),
        },
      ];
    }
    if (leg.subtype === AccountSubtype.VAT_PAYABLE) {
      return [
        {
          kind: "output",
          currency: leg.currency,
          units: units(leg.amount) * (leg.type === LineType.CREDIT ? 1 : -1),
        },
      ];
    }
    return [];
  });
}

function compareLegs(
  expected: TaxLeg[],
  actual: TaxLeg[],
  add: AddFinding,
  reason: "postedAmount" | "reversalAmount",
): void {
  const buckets = new Map<
    string,
    { kind: TaxLeg["kind"]; currency: string; expected: number; actual: number }
  >();
  const comparisons: ["expected" | "actual", TaxLeg[]][] = [
    ["expected", expected],
    ["actual", actual],
  ];
  for (const [side, legs] of comparisons) {
    for (const leg of legs) {
      const key = `${leg.kind}:${leg.currency}`;
      const bucket = buckets.get(key) ?? {
        kind: leg.kind,
        currency: leg.currency,
        expected: 0,
        actual: 0,
      };
      bucket[side] += leg.units;
      buckets.set(key, bucket);
    }
  }
  for (const bucket of buckets.values()) {
    if (bucket.expected !== bucket.actual) {
      add(reason, {
        ...bucket,
        expected: bucket.expected / 10_000,
        actual: bucket.actual / 10_000,
      });
    }
  }
}

export async function reconcileVat(
  companyId: string,
  profile: CountryProfile,
  start: Date,
  end: Date,
): Promise<VatReconciliation> {
  const evidence = await db.transaction(
    (tx) => loadVatEvidence(tx, companyId, start, end),
    {
      isolationLevel: "repeatable read",
      accessMode: "read only",
    },
  );
  const findings: VatFinding[] = [];
  let checked = 0;
  let affected = 0;
  const seen = new Set<string>();
  const loaded = new Set(evidence.entries.map(({ id }) => id));
  const from = day(start);
  const until = day(end);

  const review = (
    entry: Entry | undefined,
    bill: Bill | undefined,
    invoice: Invoice | undefined,
    expense?: ExpenseReport,
    supplierCredit?: SupplierCredit,
  ): void => {
    const reversal = Boolean(entry?.reversalOfId);
    const parent = entry?.reversalOfId
      ? evidence.originalEntries.get(entry.reversalOfId)
      : undefined;
    const invoiceOriginal = invoiceHistory.safeParse(invoice?.metadata).data
      ?.originalInvoiceId;
    const credit = Boolean(
      invoice?.providerInvoiceId.startsWith("CN-") || invoiceOriginal,
    );
    const chargeDay = billTaxSnapshot.safeParse(bill?.metadata).data
      ?.reverseCharge?.taxDate;
    const date = entry
      ? day(entry.date)
      : bill
        ? day(bill.billDate)
        : invoice
          ? day(new Date(`${invoice.invoiceDate}T00:00:00.000Z`))
          : from;
    const taxDate = bill
      ? (chargeDay ?? day(bill.billDate))
      : invoice
        ? (readLegalSnapshot(
            invoiceOriginal
              ? evidence.originalInvoices.get(invoiceOriginal)?.metadata
              : invoice.metadata,
          )?.supplyDate ?? null)
        : null;
    if (
      entry &&
      !reversal &&
      bill?.journalEntryId === entry.id &&
      chargeDay &&
      (chargeDay < from || chargeDay >= until)
    ) {
      return;
    }
    if (
      entry &&
      !reversal &&
      (!chargeDay || bill?.journalEntryId !== entry.id) &&
      (date < from || date >= until)
    ) {
      return;
    }
    const sourceRecord = bill ?? invoice ?? expense ?? supplierCredit;
    // A posting that was reversed after its source moved on to a newer
    // posting is superseded: the invoice or bill is compared to the
    // replacement, and the reversed pair only has to cancel out.
    const replacedBy = (posting: { id: string } | undefined): boolean =>
      Boolean(
        posting &&
        sourceRecord?.hasPosting &&
        sourceRecord.journalEntryId !== posting.id,
      );
    if (sourceRecord) {
      seen.add(sourceRecord.id);
    }
    const context: FindingContext = {
      source:
        bill || entry?.sourceType === JournalSourceType.AP_BILL
          ? "bill"
          : expense || entry?.sourceType === JournalSourceType.EXPENSE_REPORT
            ? "expenseReport"
            : supplierCredit ||
                entry?.sourceType === JournalSourceType.AP_CREDIT_NOTE
              ? "supplierCreditNote"
              : credit
                ? "creditNote"
                : "invoice",
      sourceId:
        bill?.id ?? invoice?.id ?? expense?.id ?? supplierCredit?.id ?? null,
      reference:
        bill?.billNumber ||
        invoice?.invoiceNumber ||
        expense?.reportNumber ||
        supplierCredit?.creditNoteNumber ||
        entry?.reference ||
        bill?.id ||
        invoice?.id ||
        "",
      journalEntryId: entry?.id ?? null,
      reversal,
      date,
      taxDate,
    };
    const before = findings.length;
    const add: AddFinding = (reason, detail) => {
      findings.push({
        ...context,
        reason,
        kind: "review",
        lineId: null,
        lineNumber: null,
        description: null,
        rate: null,
        currency:
          bill?.currency ??
          invoice?.currency ??
          expense?.currency ??
          supplierCredit?.currency ??
          null,
        expected: null,
        actual: null,
        ...detail,
      });
    };
    checked += 1;
    if (!entry) {
      add("missingPosting");
    } else if (!entry.periodValid) {
      add("postingPeriod");
    }
    if (!bill && !invoice && !expense && !supplierCredit) {
      add(reversal ? "reversalLink" : "postingLink");
    } else if (reversal) {
      if (
        !parent ||
        parent.reversalOfId ||
        parent.reversedById !== entry?.id ||
        parent.sourceType !== entry?.sourceType ||
        (sourceRecord?.journalEntryId !== parent.id && !replacedBy(parent)) ||
        (entry?.sourceId && entry.sourceId !== parent.sourceId) ||
        !parent.periodValid
      ) {
        add("reversalLink");
      } else if (entry) {
        const original = evidence.legs.get(parent.id) ?? [];
        const reversing = evidence.legs.get(entry.id) ?? [];
        if ([...original, ...reversing].some((leg) => leg.subtype === null)) {
          add("postingLink");
        } else {
          compareLegs(
            journalTaxLegs(original).map((leg) => ({
              ...leg,
              units: -leg.units,
            })),
            journalTaxLegs(reversing),
            add,
            "reversalAmount",
          );
        }
      }
    } else if (
      !entry?.reversedById ||
      !replacedBy(entry) ||
      !loaded.has(entry.reversedById)
    ) {
      // A superseded posting whose reversal lands in a later period still
      // stands in this one and is compared like a regular posting.
      const superseded = Boolean(entry?.reversedById && replacedBy(entry));
      const expected = bill
        ? billLegs(bill, profile, evidence, add)
        : invoice
          ? invoiceLegs(
              invoice,
              credit,
              profile,
              taxDate ?? date,
              evidence,
              add,
            )
          : expense
            ? expenseLegs(expense, date, profile, evidence, add)
            : supplierCredit
              ? supplierCreditLegs(supplierCredit, add)
              : [];
      if (entry && sourceRecord?.journalEntryId !== entry.id && !superseded) {
        add("postingLink");
      } else if (entry && expected.length) {
        const legs = evidence.legs.get(entry.id) ?? [];
        if (legs.some((leg) => leg.subtype === null)) {
          add("postingLink");
        } else {
          const actual = journalTaxLegs(legs);
          if (
            actual.some(
              (leg) =>
                !expected.some(({ currency }) => leg.currency === currency),
            )
          ) {
            add("postingCurrency");
          }
          compareLegs(expected, actual, add, "postedAmount");
        }
      }
    }
    if (findings.length > before) {
      affected += 1;
    }
  };

  for (const entry of evidence.entries) {
    const sourceId = entry.reversalOfId
      ? evidence.originalEntries.get(entry.reversalOfId)?.sourceId
      : entry.sourceId;
    const bill =
      sourceId && entry.sourceType === JournalSourceType.AP_BILL
        ? evidence.bills.get(sourceId)
        : undefined;
    const invoice =
      sourceId && entry.sourceType === JournalSourceType.AR_INVOICE
        ? evidence.invoices.get(sourceId)
        : undefined;
    const expense =
      sourceId && entry.sourceType === JournalSourceType.EXPENSE_REPORT
        ? evidence.expenseReports.get(sourceId)
        : undefined;
    const supplierCredit =
      sourceId && entry.sourceType === JournalSourceType.AP_CREDIT_NOTE
        ? evidence.supplierCreditNotes.get(sourceId)
        : undefined;
    review(entry, bill, invoice, expense, supplierCredit);
  }
  for (const bill of evidence.bills.values()) {
    if (!bill.hasPosting && !seen.has(bill.id)) {
      review(undefined, bill, undefined);
    }
  }
  for (const invoice of evidence.invoices.values()) {
    if (!invoice.hasPosting && !seen.has(invoice.id)) {
      review(undefined, undefined, invoice);
    }
  }
  const totals = new Map<string, VatReconciliation["totals"][number]>();
  for (const finding of findings) {
    if (
      finding.kind === "review" ||
      finding.expected === null ||
      finding.actual === null ||
      !finding.currency
    ) {
      continue;
    }
    const total = totals.get(finding.currency) ?? {
      currency: finding.currency,
      source: 0,
      input: 0,
      output: 0,
    };
    total[finding.kind] += Math.abs(
      units(finding.actual) - units(finding.expected),
    );
    totals.set(finding.currency, total);
  }
  return {
    profileAvailable: profile.country !== "XX",
    checked,
    affected,
    findings,
    totals: [...totals.values()]
      .toSorted((a, b) => a.currency.localeCompare(b.currency))
      .map((row) => ({
        currency: row.currency,
        source: row.source / 10_000,
        input: row.input / 10_000,
        output: row.output / 10_000,
      })),
  };
}
