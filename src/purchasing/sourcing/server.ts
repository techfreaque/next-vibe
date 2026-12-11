import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { purchaseOrderLines, purchaseOrders } from "../db";
import { PurchaseOrderStatus } from "../enum";
import {
  nextPurchaseOrderNumber,
  purchaseLineAmounts,
  purchaseTotals,
  validOrderReferences,
} from "../order/draft";
import {
  purchaseRequisitions,
  purchaseRfqs,
  purchasingVendorScoreRules,
} from "./db";
import { scopedTranslation } from "./i18n";
import { DEFAULT_SCORE_RULES, type ScoreRules } from "./scoring";

export type SourcingTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];
type Client = Pick<typeof db, "select">;
type MemberRole = (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];

export interface SourcingCompany {
  id: string;
  currency: string;
  role: MemberRole;
  /** Owners and admins approve requests and change scoring rules. */
  canApprove: boolean;
  /** Members and above raise requests, run RFQs and create orders. */
  canBuy: boolean;
}

export function canApprove(role: string): boolean {
  return role === CompanyMemberRole.OWNER || role === CompanyMemberRole.ADMIN;
}

export function canBuy(role: string): boolean {
  return role !== CompanyMemberRole.VIEWER;
}

/** Active membership with at least `minimumRole`, plus the company currency. */
export async function sourcingCompany(
  userId: string,
  companyId: string,
  minimumRole: MemberRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
  client: Client = db,
): Promise<ResponseType<SourcingCompany>> {
  const member = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    minimumRole,
    logger,
    locale,
    client,
  );
  if (!member.success) {
    return member;
  }
  const [company] = await client
    .select({ id: companies.id, currency: companies.currency })
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.isActive, true)))
    .limit(1);
  if (!company) {
    const { t } = scopedTranslation.scopedT(locale);
    return fail({
      message: t("errors.forbidden.description"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  return success({
    id: company.id,
    currency: (company.currency ?? "EUR").toUpperCase(),
    role: member.data.role,
    canApprove: canApprove(member.data.role),
    canBuy: canBuy(member.data.role),
  });
}

/** Serialize numbering per company inside a write transaction. */
export async function lockCompany(
  tx: SourcingTransaction,
  companyId: string,
): Promise<void> {
  await tx
    .select({ id: companies.id })
    .from(companies)
    .where(eq(companies.id, companyId))
    .for("update");
}

function yearPattern(prefix: string): string {
  return `^${prefix}-${new Date().getUTCFullYear()}-([0-9]+)$`;
}

function formatNumber(prefix: string, sequence: number): string {
  return `${prefix}-${new Date().getUTCFullYear()}-${String(sequence).padStart(4, "0")}`;
}

/** Next requisition number (PR-YYYY-NNNN); lock the company first. */
export async function nextRequisitionNumber(
  tx: SourcingTransaction,
  companyId: string,
): Promise<string> {
  const [row] = await tx
    .select({
      next: sql<number>`coalesce(max(substring(${purchaseRequisitions.requisitionNumber} from ${yearPattern("PR")})::integer), 0) + 1`.mapWith(
        Number,
      ),
    })
    .from(purchaseRequisitions)
    .where(eq(purchaseRequisitions.companyId, companyId));
  return formatNumber("PR", row?.next ?? 1);
}

/** Next RFQ number (RFQ-YYYY-NNNN); lock the company first. */
export async function nextRfqNumber(
  tx: SourcingTransaction,
  companyId: string,
): Promise<string> {
  const [row] = await tx
    .select({
      next: sql<number>`coalesce(max(substring(${purchaseRfqs.rfqNumber} from ${yearPattern("RFQ")})::integer), 0) + 1`.mapWith(
        Number,
      ),
    })
    .from(purchaseRfqs)
    .where(eq(purchaseRfqs.companyId, companyId));
  return formatNumber("RFQ", row?.next ?? 1);
}

export async function scoreRulesFor(
  client: Client,
  companyId: string,
): Promise<{ rules: ScoreRules; saved: boolean }> {
  const [row] = await client
    .select()
    .from(purchasingVendorScoreRules)
    .where(eq(purchasingVendorScoreRules.companyId, companyId))
    .limit(1);
  if (!row) {
    return { rules: DEFAULT_SCORE_RULES, saved: false };
  }
  return {
    saved: true,
    rules: {
      onTimeWeight: row.onTimeWeight,
      fillRateWeight: row.fillRateWeight,
      billAccuracyWeight: row.billAccuracyWeight,
      responseWeight: row.responseWeight,
      atRiskBelow: row.atRiskBelow,
      watchBelow: row.watchBelow,
      quotePriceWeight: row.quotePriceWeight,
      quoteLeadTimeWeight: row.quoteLeadTimeWeight,
      quotePerformanceWeight: row.quotePerformanceWeight,
    },
  };
}

export async function isCompanyVendor(
  tx: SourcingTransaction,
  companyId: string,
  userId: string,
  vendorId: string,
): Promise<boolean> {
  return validOrderReferences(tx, companyId, userId, { vendorId });
}

export async function validProducts(
  tx: SourcingTransaction,
  companyId: string,
  userId: string,
  productIds: readonly string[],
): Promise<boolean> {
  return validOrderReferences(tx, companyId, userId, { productIds });
}

export interface OrderLineInput {
  productId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
}

/**
 * Draft purchase order with lines (no tax: the buyer sets VAT on the order
 * like any other draft). Returns null when a line amount is out of range.
 */
export async function createDraftOrder(
  tx: SourcingTransaction,
  input: {
    companyId: string;
    vendorId: string;
    currency: string;
    userId: string;
    notes: string | null;
    expectedDeliveryDate: Date | null;
    lines: readonly OrderLineInput[];
  },
): Promise<{ id: string; poNumber: string; total: number } | null> {
  const amounts = input.lines.map((line) => purchaseLineAmounts(line));
  if (amounts.some((amount) => amount === null)) {
    return null;
  }
  const poNumber = await nextPurchaseOrderNumber(tx, input.companyId);
  const [order] = await tx
    .insert(purchaseOrders)
    .values({
      companyId: input.companyId,
      vendorId: input.vendorId,
      poNumber,
      status: PurchaseOrderStatus.DRAFT,
      currency: input.currency,
      expectedDeliveryDate: input.expectedDeliveryDate,
      notes: input.notes,
      createdByUserId: input.userId,
    })
    .returning({ id: purchaseOrders.id });
  if (!order) {
    return null;
  }
  await tx.insert(purchaseOrderLines).values(
    input.lines.map((line, index) => {
      const amount = amounts[index];
      return {
        poId: order.id,
        productId: line.productId,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        taxRate: 0,
        taxAmount: amount?.taxAmount ?? 0,
        lineTotal: amount?.lineTotal ?? 0,
        sortOrder: index,
      };
    }),
  );
  const totals = await purchaseTotals(tx, order.id);
  await tx
    .update(purchaseOrders)
    .set({ ...totals, updatedAt: new Date() })
    .where(eq(purchaseOrders.id, order.id));
  return { id: order.id, poNumber, total: totals.total };
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Date-only string to a UTC midnight Date (for purchase_orders timestamps). */
export function dateFromIso(value: string | null): Date | null {
  return value ? new Date(`${value}T00:00:00.000Z`) : null;
}
