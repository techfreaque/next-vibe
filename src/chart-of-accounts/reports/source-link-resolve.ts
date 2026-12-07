/**
 * Server side of the journal source drill-down (see `source-link.ts`):
 * turns `(sourceType, sourceId)` pairs into the document that opens them and
 * the business partner named on it. Batched per document table.
 */

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { contactPartners } from "@/contacts/db";
import { expenseReports } from "@/expenses/db";
import { bankStatementLines, bankStatements } from "@/finance/bank/db";
import { hrEmployees } from "@/hr/db";
import { stockMovements } from "@/inventory/db";
import {
  inventoryCostLots,
  inventoryFifoAllocations,
} from "@/inventory/lots/db";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { vendorCreditNotes } from "@/payment/vendor-credit/db";
import { posOrders } from "@/pos/db";
import {
  purchaseOrders,
  purchaseReceipts,
  purchasingVendors,
} from "@/purchasing/db";
import { salesDeliveries, salesOrders } from "@/sales/db";

import {
  type JournalSourceLink,
  type JournalSourceLinkKind,
  journalSourceTargets,
  journalSourceTypeKey,
} from "./source-link";

type Reader = Pick<typeof db, "select">;

export interface JournalSourceRef {
  sourceType: string;
  sourceId: string | null;
}

export interface ResolvedJournalSource {
  link: JournalSourceLink;
  partner: string | null;
}

function refKey(ref: JournalSourceRef): string {
  return `${journalSourceTypeKey(ref.sourceType)}:${ref.sourceId ?? ""}`;
}

const isUuid = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(
    value,
  );

interface DocumentHit {
  kind: JournalSourceLinkKind;
  id: string;
  partner: string | null;
}

/** Resolve the document and partner for each distinct source of the given lines. */
export async function resolveJournalSources(
  reader: Reader,
  companyId: string,
  refs: readonly JournalSourceRef[],
): Promise<Map<string, ResolvedJournalSource>> {
  const wanted = new Map<
    JournalSourceLinkKind | "salesDelivery" | "stock" | "bank",
    Set<string>
  >();
  const plan = new Map<
    string,
    { via: JournalSourceLinkKind | "salesDelivery" | "stock" | "bank" }
  >();
  for (const ref of refs) {
    if (!ref.sourceId || !isUuid(ref.sourceId)) {
      continue;
    }
    const strategy = journalSourceTargets[journalSourceTypeKey(ref.sourceType)];
    if (!strategy) {
      continue;
    }
    const via = strategy.via === "direct" ? strategy.kind : strategy.via;
    plan.set(refKey(ref), { via });
    const ids = wanted.get(via) ?? new Set<string>();
    ids.add(ref.sourceId);
    wanted.set(via, ids);
  }

  // hits[via][sourceId] = the document that source id resolves to
  const hits = new Map<string, DocumentHit>();
  const put = (
    via: string,
    sourceId: string,
    kind: JournalSourceLinkKind,
    id: string,
    partner: string | null,
  ): void => {
    hits.set(`${via}:${sourceId}`, { kind, id, partner });
  };
  const ids = (key: Parameters<typeof wanted.get>[0]): string[] => [
    ...(wanted.get(key) ?? []),
  ];

  const invoiceIds = ids("invoice");
  if (invoiceIds.length) {
    const rows = await reader
      .select({
        id: paymentInvoices.id,
        partner: sql<
          string | null
        >`coalesce(${contactPartners.name}, case when jsonb_typeof(${paymentInvoices.metadata}->'customerName') = 'string' then nullif(trim(${paymentInvoices.metadata}->>'customerName'), '') end)`,
      })
      .from(paymentInvoices)
      .leftJoin(
        contactPartners,
        eq(contactPartners.id, paymentInvoices.partnerId),
      )
      .where(
        and(
          eq(paymentInvoices.companyId, companyId),
          inArray(paymentInvoices.id, invoiceIds),
        ),
      );
    for (const row of rows) {
      put("invoice", row.id, "invoice", row.id, row.partner);
    }
  }

  const billIds = ids("bill");
  if (billIds.length) {
    const rows = await reader
      .select({ id: paymentBills.id, partner: paymentBills.supplierName })
      .from(paymentBills)
      .where(
        and(
          eq(paymentBills.companyId, companyId),
          inArray(paymentBills.id, billIds),
        ),
      );
    for (const row of rows) {
      put("bill", row.id, "bill", row.id, row.partner);
    }
  }

  const creditIds = ids("vendorCredit");
  if (creditIds.length) {
    const rows = await reader
      .select({
        id: vendorCreditNotes.id,
        partner: vendorCreditNotes.supplierName,
      })
      .from(vendorCreditNotes)
      .where(
        and(
          eq(vendorCreditNotes.companyId, companyId),
          inArray(vendorCreditNotes.id, creditIds),
        ),
      );
    for (const row of rows) {
      put("vendorCredit", row.id, "vendorCredit", row.id, row.partner);
    }
  }

  const reportIds = ids("expenseReport");
  if (reportIds.length) {
    const rows = await reader
      .select({ id: expenseReports.id, partner: hrEmployees.name })
      .from(expenseReports)
      .leftJoin(hrEmployees, eq(hrEmployees.id, expenseReports.employeeId))
      .where(
        and(
          eq(expenseReports.companyId, companyId),
          inArray(expenseReports.id, reportIds),
        ),
      );
    for (const row of rows) {
      put("expenseReport", row.id, "expenseReport", row.id, row.partner);
    }
  }

  const posOrderIds = ids("posOrder");
  if (posOrderIds.length) {
    const rows = await reader
      .select({ id: posOrders.id })
      .from(posOrders)
      .where(inArray(posOrders.id, posOrderIds));
    for (const row of rows) {
      put("posOrder", row.id, "posOrder", row.id, null);
    }
  }

  for (const kind of ["posSession", "openingBalance"] as const) {
    for (const id of ids(kind)) {
      put(kind, id, kind, id, null);
    }
  }

  const deliveryIds = ids("salesDelivery");
  if (deliveryIds.length) {
    const rows = await reader
      .select({
        id: salesDeliveries.id,
        orderId: salesOrders.id,
        partner: contactPartners.name,
      })
      .from(salesDeliveries)
      .innerJoin(salesOrders, eq(salesOrders.id, salesDeliveries.orderId))
      .leftJoin(contactPartners, eq(contactPartners.id, salesOrders.partnerId))
      .where(
        and(
          eq(salesOrders.companyId, companyId),
          inArray(salesDeliveries.id, deliveryIds),
        ),
      );
    for (const row of rows) {
      put("salesDelivery", row.id, "salesOrder", row.orderId, row.partner);
    }
  }

  const stockIds = ids("stock");
  if (stockIds.length) {
    const receipts = await reader
      .select({
        id: purchaseReceipts.id,
        poId: purchaseReceipts.poId,
        partner: purchasingVendors.name,
      })
      .from(purchaseReceipts)
      .innerJoin(purchaseOrders, eq(purchaseOrders.id, purchaseReceipts.poId))
      .leftJoin(
        purchasingVendors,
        eq(purchasingVendors.id, purchaseOrders.vendorId),
      )
      .where(
        and(
          eq(purchaseOrders.companyId, companyId),
          inArray(purchaseReceipts.id, stockIds),
        ),
      );
    for (const row of receipts) {
      put("stock", row.id, "purchaseOrder", row.poId, row.partner);
    }
    const movements = await reader
      .select({ id: stockMovements.id, productId: stockMovements.productId })
      .from(stockMovements)
      .where(inArray(stockMovements.id, stockIds));
    for (const row of movements) {
      put("stock", row.id, "product", row.productId, null);
    }
    const lots = await reader
      .select({
        id: inventoryCostLots.id,
        productId: inventoryCostLots.productId,
      })
      .from(inventoryCostLots)
      .where(
        and(
          eq(inventoryCostLots.companyId, companyId),
          inArray(inventoryCostLots.id, stockIds),
        ),
      );
    for (const row of lots) {
      put("stock", row.id, "product", row.productId, null);
    }
    const allocations = await reader
      .select({
        id: inventoryFifoAllocations.id,
        productId: inventoryFifoAllocations.productId,
      })
      .from(inventoryFifoAllocations)
      .where(
        and(
          eq(inventoryFifoAllocations.companyId, companyId),
          inArray(inventoryFifoAllocations.id, stockIds),
        ),
      );
    for (const row of allocations) {
      put("stock", row.id, "product", row.productId, null);
    }
  }

  const bankIds = ids("bank");
  if (bankIds.length) {
    const statements = await reader
      .select({ id: bankStatements.id })
      .from(bankStatements)
      .where(
        and(
          eq(bankStatements.companyId, companyId),
          inArray(bankStatements.id, bankIds),
        ),
      );
    for (const row of statements) {
      put("bank", row.id, "bankStatement", row.id, null);
    }
    const lines = await reader
      .select({
        id: bankStatementLines.id,
        statementId: bankStatementLines.statementId,
        partner: bankStatementLines.counterparty,
      })
      .from(bankStatementLines)
      .where(
        and(
          eq(bankStatementLines.companyId, companyId),
          inArray(bankStatementLines.id, bankIds),
        ),
      );
    for (const row of lines) {
      if (row.statementId) {
        put("bank", row.id, "bankStatement", row.statementId, row.partner);
      }
    }
  }

  const resolved = new Map<string, ResolvedJournalSource>();
  for (const ref of refs) {
    const key = refKey(ref);
    const step = plan.get(key);
    const hit = step && ref.sourceId && hits.get(`${step.via}:${ref.sourceId}`);
    resolved.set(
      key,
      hit
        ? {
            link: { kind: hit.kind, id: hit.id, companyId },
            partner: hit.partner,
          }
        : { link: null, partner: null },
    );
  }
  return resolved;
}

/** Lookup key for a line in the map returned by resolveJournalSources. */
export function journalSourceKey(ref: JournalSourceRef): string {
  return refKey(ref);
}
