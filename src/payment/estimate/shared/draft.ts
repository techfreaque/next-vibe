import "server-only";

import { and, eq, inArray, isNull, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { UserRole, type UserRoleValue } from "next-vibe/identity/roles/enum";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { resolveDocumentCustomer } from "@/contacts/partner/shared/document-customer";
import { canNameUserAsCustomer } from "@/finance/document-company-scope";
import { type LineShape, lineShape } from "@/finance/line-shape";
import { catalogProducts } from "@/products/db";
import { companyProject } from "@/projects/shared/company-project";
import { resolveOrderLineUnitPrice } from "@/sales/pricelist/shared/pricing";
import { TaxCalculator } from "@/tax/calculator";
import {
  LINE_SETTLEMENT_V1,
  supportsLineCentSettlement,
} from "@/tax/line-settlement";

import { paymentEstimateLines, paymentEstimates } from "../../db";
import { calculateInvoiceLine } from "../../invoice/line/shared/amounts";
import type { EstimateCreateRequestOutput } from "../create/definition";
import { scopedTranslation } from "../create/i18n";

export function estimateLine(
  line: {
    description: string;
    productId?: string | null;
    quantity?: number;
    unitPrice: number;
    taxRate?: number;
    sortOrder?: number;
  } & LineShape,
  index: number,
  settlement?: typeof LINE_SETTLEMENT_V1,
):
  | (ReturnType<typeof calculateInvoiceLine> &
      Required<LineShape> & {
        description: string;
        productId: string | null;
        sortOrder: number;
      })
  | null {
  const quantity = line.quantity ?? 1;
  const taxRate = line.taxRate ?? 0;
  if (
    !line.description.trim() ||
    quantity <= 0 ||
    line.unitPrice < 0 ||
    taxRate < 0 ||
    taxRate > 1 ||
    ![quantity, line.unitPrice, taxRate].every(
      (value) =>
        Number.isFinite(value) &&
        value < 100_000_000 &&
        TaxCalculator.roundToFour(value) === value,
    )
  ) {
    return null;
  }
  const amounts = calculateInvoiceLine(
    {
      quantity,
      unitPrice: line.unitPrice,
      taxRate,
    },
    settlement,
  );
  if (amounts.lineTotal >= 100_000_000) {
    return null;
  }
  return {
    description: line.description.trim(),
    productId: line.productId ?? null,
    sortOrder: line.sortOrder ?? index,
    ...lineShape(line),
    ...amounts,
  };
}

export async function estimateProductScope(
  tx: LedgerTransaction,
  companyId: string,
  userId: string,
  productIds: readonly string[],
): Promise<boolean> {
  const ids = [...new Set(productIds)];
  if (ids.length === 0) {
    return true;
  }
  const products = await tx
    .select({ id: catalogProducts.id })
    .from(catalogProducts)
    .where(
      and(
        inArray(catalogProducts.id, ids),
        or(
          eq(catalogProducts.companyId, companyId),
          and(
            isNull(catalogProducts.companyId),
            eq(catalogProducts.ownerUserId, userId),
          ),
        ),
      ),
    )
    .for("share");
  return products.length === ids.length;
}

/** The caller holds the company lock before allocating the next number. */
export async function nextEstimateNumber(
  tx: LedgerTransaction,
  companyId: string,
): Promise<string> {
  const prefix = `EST-${new Date().getUTCFullYear()}-`;
  const [row] = await tx
    .select({
      next: sql<string>`(coalesce(max(substring(${paymentEstimates.estimateNumber} from '[0-9]+$')::numeric),0)+1)::text`,
    })
    .from(paymentEstimates)
    .where(
      and(
        eq(paymentEstimates.companyId, companyId),
        sql`${paymentEstimates.estimateNumber} ~ ${`^${prefix}[0-9]+$`}`,
      ),
    );
  return prefix + (row?.next ?? "1").padStart(4, "0");
}

/** Aggregate stored line amounts so the draft agrees with its eventual invoice. */
export async function refreshEstimateTotals(
  tx: LedgerTransaction,
  estimateId: string,
): Promise<void> {
  const [totals] = await tx
    .select({
      subtotal:
        sql<number>`coalesce(sum(${paymentEstimateLines.lineTotal}-${paymentEstimateLines.taxAmount}),0)`.mapWith(
          Number,
        ),
      taxAmount:
        sql<number>`coalesce(sum(${paymentEstimateLines.taxAmount}),0)`.mapWith(
          Number,
        ),
      total:
        sql<number>`coalesce(sum(${paymentEstimateLines.lineTotal}),0)`.mapWith(
          Number,
        ),
    })
    .from(paymentEstimateLines)
    .where(eq(paymentEstimateLines.estimateId, estimateId));
  await tx
    .update(paymentEstimates)
    .set({ ...totals, updatedAt: new Date() })
    .where(eq(paymentEstimates.id, estimateId));
}

type EstimateDraftInput = Omit<
  EstimateCreateRequestOutput,
  "companyId" | "opportunityId"
>;

/**
 * Check what was filled in on a quote and work out its lines and totals: the
 * same rules for a new quote and for editing a draft. The caller holds the
 * company lock and has checked document rights.
 */
export async function prepareEstimateDraft(
  tx: LedgerTransaction,
  input: {
    companyId: string;
    companyCurrency: string | null;
    userId: string;
    callerRoles: readonly UserRoleValue[];
    data: EstimateDraftInput;
    locale: CountryLanguage;
  },
): Promise<
  ResponseType<{
    values: Omit<
      typeof paymentEstimates.$inferInsert,
      "id" | "companyId" | "estimateNumber" | "status"
    >;
    lines: NonNullable<ReturnType<typeof estimateLine>>[];
  }>
> {
  const { t } = scopedTranslation.scopedT(input.locale);
  const { companyId, userId, data } = input;
  const notFound = fail({
    message: t("post.errors.notFound.title"),
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  const invalid = fail({
    message: t("post.errors.validation.title"),
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  const partner = data.partnerId
    ? await resolveDocumentCustomer(tx, data.partnerId, companyId)
    : null;
  if (data.partnerId && !partner) {
    return notFound;
  }
  if (
    data.projectId &&
    !(await companyProject(tx, data.projectId, companyId))
  ) {
    return notFound;
  }
  if (
    data.customerId &&
    !(await canNameUserAsCustomer(tx, {
      companyId,
      customerId: data.customerId,
      callerId: userId,
      callerIsPlatformAdmin: input.callerRoles.includes(UserRole.ADMIN),
    }))
  ) {
    return notFound;
  }
  const wantedCurrency =
    data.currency ?? partner?.defaultCurrency ?? input.companyCurrency ?? "EUR";
  const currency = CurrenciesArr.find((code) => code === wantedCurrency);
  if (!currency) {
    return invalid;
  }
  const settlement = supportsLineCentSettlement(currency)
    ? LINE_SETTLEMENT_V1
    : undefined;
  const inputs = data.lines ?? [];
  // Product scope first: no price lookup on another company's product.
  if (
    !(await estimateProductScope(
      tx,
      companyId,
      userId,
      inputs.flatMap(({ productId }) => (productId ? [productId] : [])),
    ))
  ) {
    return invalid;
  }
  const lines = [];
  let grossUnits = 0;
  let taxUnits = 0;
  for (const [index, line] of inputs.entries()) {
    const unitPrice = await resolveOrderLineUnitPrice(tx, {
      companyId,
      userId,
      partnerId: partner?.id,
      pricelistId: partner?.pricelistId,
      productId: line.productId,
      quantity: line.quantity,
      currency,
      unitPrice: line.unitPrice,
    });
    const priced =
      unitPrice === undefined
        ? null
        : estimateLine({ ...line, unitPrice }, index, settlement);
    if (!priced) {
      return invalid;
    }
    grossUnits += Math.round(priced.lineTotal * 10_000);
    taxUnits += Math.round(priced.taxAmount * 10_000);
    lines.push(priced);
  }
  if (grossUnits >= 1_000_000_000_000) {
    return invalid;
  }
  return success({
    values: {
      currency,
      metadata: settlement ? { lineSettlement: settlement } : null,
      partnerId: partner?.id ?? null,
      // New lines without a price take it from this pricelist.
      pricelistId: partner?.pricelistId ?? null,
      customerId: data.customerId ?? null,
      projectId: data.projectId ?? null,
      customerEmail: data.customerEmail ?? partner?.email ?? null,
      customerName: data.customerName ?? partner?.name ?? null,
      validUntil: data.validUntil ? new Date(data.validUntil) : null,
      title: data.title ?? null,
      notes: data.notes ?? null,
      terms: data.terms ?? null,
      subtotal: (grossUnits - taxUnits) / 10_000,
      taxAmount: taxUnits / 10_000,
      total: grossUnits / 10_000,
    },
    lines,
  });
}
