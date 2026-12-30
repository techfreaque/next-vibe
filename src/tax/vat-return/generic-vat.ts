/**
 * Generic country-agnostic VAT return summary by rate.
 * Used for any country without a specialized statutory XML schema so the
 * VAT return tool works for every company worldwide.
 */

import { roundToTwoDecimals } from "@/finance/money";

import type { CountryFilingLine } from "./de-ustva";
import type { VatReportRow, ZeroRatedSales } from "./sk-dph";

export interface GenericVatResult {
  lines: CountryFilingLine[];
  csv: string;
  csvFileName: string;
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

export interface VatHeadline {
  outputVat: number;
  inputVat: number;
  netDue: number;
}

/**
 * The three numbers a VAT return boils down to: VAT charged on sales
 * (including reverse-charge acquisitions), deductible input VAT, and the
 * balance to pay (negative = refund). Same rules as the generic return lines.
 * Rows the country form could not map are left out, so the net matches the
 * form's own total.
 */
export function summarizeVatRows(
  rows: readonly VatReportRow[],
  unmapped: readonly VatReportRow[] = [],
): VatHeadline {
  const skip = new Set(unmapped);
  let outputVat = 0;
  let inputVat = 0;
  for (const row of rows) {
    if (skip.has(row)) {
      continue;
    }
    if (
      row.direction === "sales" ||
      row.direction === "posSales" ||
      row.direction === "creditNotes"
    ) {
      outputVat += row.taxAmount;
    } else if (row.direction === "reverseCharge") {
      outputVat += row.taxAmount;
      if (row.reverseChargeDeductible !== false) {
        inputVat += row.taxAmount;
      }
    } else if (row.direction === "purchases") {
      inputVat += row.taxAmount;
    }
  }
  return {
    outputVat: roundToTwoDecimals(outputVat),
    inputVat: roundToTwoDecimals(inputVat),
    netDue: roundToTwoDecimals(
      roundToTwoDecimals(outputVat) - roundToTwoDecimals(inputVat),
    ),
  };
}

export function buildGenericVatReturn(
  rows: readonly VatReportRow[],
  zeroRated: ZeroRatedSales & { euServicesReverseCharge: number },
  countryCode: string,
  currency: string,
  periodKey: string,
): GenericVatResult {
  const outputByRate = new Map<number, { base: number; tax: number }>();
  let reverseBase = 0;
  let reverseTax = 0;
  let inputBase = 0;
  let inputTax = 0;

  for (const row of rows) {
    if (row.direction === "nonDeductible") {
      continue;
    }
    const ratePct = row.rate === null ? 0 : Math.round(row.rate * 1000) / 10;
    if (
      row.direction === "sales" ||
      row.direction === "posSales" ||
      row.direction === "creditNotes"
    ) {
      if (ratePct === 0 && row.taxAmount === 0) {
        continue;
      }
      const bucket = outputByRate.get(ratePct) ?? { base: 0, tax: 0 };
      bucket.base += row.taxableAmount;
      bucket.tax += row.taxAmount;
      outputByRate.set(ratePct, bucket);
    } else if (row.direction === "reverseCharge") {
      reverseBase += row.taxableAmount;
      reverseTax += row.taxAmount;
      inputTax += row.taxAmount;
    } else if (row.direction === "purchases") {
      inputBase += row.taxableAmount;
      inputTax += row.taxAmount;
    }
  }

  const lines: CountryFilingLine[] = [];
  let totalOutputTax = 0;
  let totalOutputBase = 0;

  for (const [ratePct, bucket] of [...outputByRate.entries()].toSorted(
    (a, b) => b[0] - a[0],
  )) {
    const base = roundToTwoDecimals(bucket.base);
    const tax = roundToTwoDecimals(bucket.tax);
    totalOutputBase += base;
    totalOutputTax += tax;
    lines.push({
      line: `OUT-${ratePct}%`,
      key: "outRate",
      rate: ratePct,
      label: `Taxable supplies at ${ratePct}%`,
      base,
      amount: tax,
    });
  }

  const totalExempt = roundToTwoDecimals(
    zeroRated.euGoods +
      zeroRated.exports +
      zeroRated.otherExempt +
      zeroRated.euServicesReverseCharge,
  );
  if (totalExempt !== 0) {
    lines.push({
      line: "OUT-0%",
      key: "outZero",
      label: "Zero-rated, export and exempt supplies",
      base: totalExempt,
      amount: 0,
    });
  }

  if (reverseTax !== 0 || reverseBase !== 0) {
    totalOutputTax += roundToTwoDecimals(reverseTax);
    lines.push({
      line: "RC-IN",
      key: "reverseCharge",
      label: "Reverse-charge acquisitions",
      base: roundToTwoDecimals(reverseBase),
      amount: roundToTwoDecimals(reverseTax),
    });
  }

  lines.push({
    line: "OUT-TOT",
    key: "outTotal",
    label: "Total output VAT",
    base: roundToTwoDecimals(totalOutputBase + totalExempt),
    amount: roundToTwoDecimals(totalOutputTax),
    isTotal: true,
  });

  lines.push({
    line: "IN-VAT",
    key: "inputVat",
    label: "Deductible input VAT",
    base: roundToTwoDecimals(inputBase),
    amount: roundToTwoDecimals(inputTax),
  });

  const netPayable = roundToTwoDecimals(totalOutputTax - inputTax);
  lines.push({
    line: "NET-VAT",
    key: netPayable >= 0 ? "netPayable" : "netRefundable",
    label: netPayable >= 0 ? "Net VAT payable" : "Net VAT refundable",
    amount: netPayable,
    isTotal: true,
  });

  const csv = [
    `code;description;base_${currency};vat_${currency}`,
    ...lines.map(
      (l) =>
        `${csvCell(l.line)};${csvCell(l.label)};${l.base !== undefined ? l.base.toFixed(2) : ""};${l.amount.toFixed(2)}`,
    ),
  ].join("\n");

  const code = (countryCode || "XX").toUpperCase();
  return {
    lines,
    csv,
    csvFileName: `VAT_Return_${code}_${periodKey}.csv`,
  };
}
