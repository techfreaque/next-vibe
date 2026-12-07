import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { z } from "zod";

import {
  calculateBillLine,
  summarizeBillLines,
} from "@/payment/bill/create/amounts";
import type { BillCreateRequestOutput } from "@/payment/bill/create/definition";
import { normalizeIdentifier } from "@/tax/compliance/identifiers";
import { getCountryProfile } from "@/tax/compliance/profiles";
import { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import type { ImportDocument, ImportParty, ImportProvenance } from "./model";

export interface ImportCompany {
  name: string;
  registrationNumber: string | null;
  vatNumber: string | null;
  taxId: string | null;
  country: string | null;
  currency: string | null;
}

export function normalizeRegistration(
  value: string | null,
  country: string | null,
): string | null {
  const normalized = normalizeIdentifier(value);
  return getCountryProfile(country).identifiers === "SK" &&
    normalized &&
    /^\d{6,8}$/u.test(normalized)
    ? normalized.padStart(8, "0")
    : normalized;
}

export function matchesSourceCompany(
  company: ImportCompany,
  source: ImportProvenance,
  buyer: ImportParty | null,
): boolean {
  const unitId = normalizeRegistration(
    company.registrationNumber,
    company.country,
  );
  return (
    unitId !== null &&
    unitId === normalizeRegistration(source.sourceUnit, company.country) &&
    (!buyer?.registration ||
      normalizeRegistration(buyer.registration, company.country) === unitId) &&
    (!buyer?.vatId ||
      normalizeIdentifier(buyer.vatId) ===
        normalizeIdentifier(company.vatNumber)) &&
    (!buyer?.taxId ||
      normalizeIdentifier(buyer.taxId) ===
        normalizeIdentifier(company.taxId)) &&
    (!buyer?.country || buyer.country === company.country?.trim().toUpperCase())
  );
}

export interface ImportVendor {
  id: string;
  name: string;
  vatNumber: string | null;
  taxId: string | null;
  country: string | null;
}
export function matchSupplier(
  supplier: ImportParty,
  vendors: readonly ImportVendor[],
): ImportVendor | undefined {
  const vat = normalizeIdentifier(supplier.vatId);
  const tax = normalizeIdentifier(supplier.taxId);
  if (!vat && !tax) {
    return undefined;
  }
  const candidates = vendors.filter(
    (vendor) =>
      (!vat || vat === normalizeIdentifier(vendor.vatNumber)) &&
      (!tax || tax === normalizeIdentifier(vendor.taxId)) &&
      (!supplier.country ||
        supplier.country === vendor.country?.trim().toUpperCase()),
  );
  return candidates.length === 1 ? candidates[0] : undefined;
}

const postingCurrencySchema = z.enum(CurrenciesArr);

type DraftMapping =
  | { issue: "amount" | "currency" | "mapping" }
  | {
      input: Pick<
        BillCreateRequestOutput,
        | "supplierVatNumber"
        | "billNumber"
        | "billDate"
        | "dueDate"
        | "currency"
        | "lineItems"
      >;
    };

export function draftInput(invoice: ImportDocument): DraftMapping {
  const currency = postingCurrencySchema.safeParse(invoice.currency);
  if (!currency.success) {
    return { issue: "currency" };
  }
  const lineItems = [];
  for (const line of invoice.lines) {
    if (line.taxRate === null) {
      return { issue: "mapping" };
    }
    const input = {
      description: line.description,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      taxRate: line.taxRate,
    };
    const calculated = calculateBillLine(input, LINE_SETTLEMENT_V1);
    if (
      calculated.taxAmount !== line.tax ||
      calculated.lineTotal !== line.gross
    ) {
      return { issue: "amount" };
    }
    lineItems.push(input);
  }
  const totals = summarizeBillLines(
    lineItems.map((line) => calculateBillLine(line, LINE_SETTLEMENT_V1)),
  );
  if (
    !totals.valid ||
    totals.subtotal !== invoice.totals.net ||
    totals.taxAmount !== invoice.totals.tax ||
    totals.total !== invoice.totals.gross
  ) {
    return { issue: "amount" };
  }
  return {
    input: {
      supplierVatNumber: invoice.supplier.vatId ?? undefined,
      billNumber: invoice.supplierNumber,
      billDate: new Date(invoice.date),
      dueDate: invoice.dueDate ? new Date(invoice.dueDate) : null,
      currency: currency.data,
      lineItems,
    },
  };
}

export function sourceKeys(invoice: ImportDocument): {
  sourceBookNumber: string;
  sourceId: string | null;
  sourceExternalId: string | null;
} {
  return {
    sourceBookNumber: invoice.bookNumber.toUpperCase(),
    sourceId: invoice.sourceId,
    sourceExternalId: invoice.externalId
      ? JSON.stringify([invoice.externalId.system, invoice.externalId.id])
      : null,
  };
}
