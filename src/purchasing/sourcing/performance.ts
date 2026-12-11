import "server-only";

import { and, eq, gte, inArray, lt, notInArray } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { contactPartners } from "@/contacts/db";
import { paymentBillLines, paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import { purchaseOrderLines, purchaseOrders, purchaseReceipts } from "../db";
import { PurchaseOrderStatus } from "../enum";
import { purchaseRfqs, purchaseRfqVendors } from "./db";
import { RfqStatus, RfqVendorStatus, type VendorRatingValue } from "./enum";
import {
  BILL_PRICE_TOLERANCE,
  performanceScore,
  rate,
  ratingFor,
  type ScoreRules,
} from "./scoring";

type Client = Pick<typeof db, "select">;

/** Orders that left the building: their delivery can be measured. */
const DELIVERING_STATUSES = [
  PurchaseOrderStatus.SENT,
  PurchaseOrderStatus.CONFIRMED,
  PurchaseOrderStatus.PARTIALLY_RECEIVED,
  PurchaseOrderStatus.RECEIVED,
  PurchaseOrderStatus.BILLED,
] as const;
const RECEIVED_STATUSES: readonly string[] = [
  PurchaseOrderStatus.PARTIALLY_RECEIVED,
  PurchaseOrderStatus.RECEIVED,
  PurchaseOrderStatus.BILLED,
];

interface Tally {
  deliveries: number;
  onTime: number;
  timed: number;
  ordered: number;
  filled: number;
  orders: Set<string>;
  leadDays: number[];
  billLines: number;
  accurateLines: number;
  invited: number;
  responded: number;
}

function emptyTally(): Tally {
  return {
    deliveries: 0,
    onTime: 0,
    timed: 0,
    ordered: 0,
    filled: 0,
    orders: new Set(),
    leadDays: [],
    billLines: 0,
    accurateLines: 0,
    invited: 0,
    responded: 0,
  };
}

function day(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function month(date: Date): string {
  return date.toISOString().slice(0, 7);
}

function nextDay(iso: string): Date {
  const date = new Date(`${iso}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date;
}

export interface VendorPerformanceRow {
  vendorId: string;
  vendorName: string;
  orders: number;
  deliveries: number;
  onTimeRate: number | null;
  fillRate: number | null;
  billAccuracyRate: number | null;
  responseRate: number | null;
  avgLeadTimeDays: number | null;
  score: number | null;
  rating: VendorRatingValue;
}

export interface PerformancePoint {
  month: string;
  deliveries: number;
  onTimeRate: number | null;
  fillRate: number | null;
  score: number | null;
}

function summarize(
  tally: Tally,
  rules: ScoreRules,
): Omit<VendorPerformanceRow, "vendorId" | "vendorName"> {
  const kpis = {
    onTimeRate: rate(tally.onTime, tally.timed),
    fillRate: rate(tally.filled, tally.ordered),
    billAccuracyRate: rate(tally.accurateLines, tally.billLines),
    responseRate: rate(tally.responded, tally.invited),
  };
  const score = performanceScore(kpis, rules);
  return {
    orders: tally.orders.size,
    deliveries: tally.deliveries,
    ...kpis,
    avgLeadTimeDays:
      tally.leadDays.length > 0
        ? Math.round(
            (tally.leadDays.reduce((sum, days) => sum + days, 0) /
              tally.leadDays.length) *
              10,
          ) / 10
        : null,
    score,
    rating: ratingFor(score, rules),
  };
}

/**
 * Supplier KPIs over [from, to] (calendar days, inclusive) from the company's
 * own purchase orders, goods receipts, supplier bills and RFQ invitations:
 * on-time delivery, fill rate, bill price accuracy against the order, quote
 * response rate and average lead time, plus a monthly series.
 */
export async function loadVendorPerformance(
  client: Client,
  companyId: string,
  range: { from: string; to: string; today: string },
  rules: ScoreRules,
  vendorIds?: readonly string[],
): Promise<{ vendors: VendorPerformanceRow[]; series: PerformancePoint[] }> {
  const start = new Date(`${range.from}T00:00:00.000Z`);
  const end = nextDay(range.to);
  const vendorFilter =
    vendorIds && vendorIds.length > 0 ? [...vendorIds] : undefined;
  const byVendor = new Map<string, Tally>();
  const byMonth = new Map<string, Tally>();
  const tallies = (vendorId: string, at: Date): Tally[] => {
    const vendor = byVendor.get(vendorId) ?? emptyTally();
    byVendor.set(vendorId, vendor);
    const key = month(at);
    const bucket = byMonth.get(key) ?? emptyTally();
    byMonth.set(key, bucket);
    return [vendor, bucket];
  };

  // 1. Deliveries: each goods receipt is on time when it arrived on or before
  //    the order's expected delivery day.
  const receipts = await client
    .select({
      poId: purchaseOrders.id,
      vendorId: purchaseOrders.vendorId,
      receivedAt: purchaseReceipts.receivedAt,
      expected: purchaseOrders.expectedDeliveryDate,
    })
    .from(purchaseReceipts)
    .innerJoin(purchaseOrders, eq(purchaseOrders.id, purchaseReceipts.poId))
    .where(
      and(
        eq(purchaseOrders.companyId, companyId),
        gte(purchaseReceipts.receivedAt, start),
        lt(purchaseReceipts.receivedAt, end),
        vendorFilter
          ? inArray(purchaseOrders.vendorId, vendorFilter)
          : undefined,
      ),
    );
  for (const receipt of receipts) {
    for (const tally of tallies(receipt.vendorId, receipt.receivedAt)) {
      tally.deliveries += 1;
      if (receipt.expected) {
        tally.timed += 1;
        if (day(receipt.receivedAt) <= day(receipt.expected)) {
          tally.onTime += 1;
        }
      }
    }
  }

  // 2. Orders in the period (by expected day, else creation) for fill rate,
  //    lead time and late orders nothing arrived for.
  const orderRows = await client
    .select({
      poId: purchaseOrders.id,
      vendorId: purchaseOrders.vendorId,
      status: purchaseOrders.status,
      expected: purchaseOrders.expectedDeliveryDate,
      createdAt: purchaseOrders.createdAt,
      confirmedAt: purchaseOrders.confirmedAt,
      receivedAt: purchaseOrders.receivedAt,
      quantity: purchaseOrderLines.quantity,
      received: purchaseOrderLines.quantityReceived,
    })
    .from(purchaseOrders)
    .innerJoin(
      purchaseOrderLines,
      eq(purchaseOrderLines.poId, purchaseOrders.id),
    )
    .where(
      and(
        eq(purchaseOrders.companyId, companyId),
        inArray(purchaseOrders.status, [...DELIVERING_STATUSES]),
        vendorFilter
          ? inArray(purchaseOrders.vendorId, vendorFilter)
          : undefined,
      ),
    );
  const todayDate = new Date(`${range.today}T00:00:00.000Z`);
  const lateCounted = new Set<string>();
  const leadCounted = new Set<string>();
  for (const row of orderRows) {
    const anchor = row.expected ?? row.createdAt;
    if (anchor < start || anchor >= end) {
      continue;
    }
    const received = RECEIVED_STATUSES.includes(row.status);
    const overdue =
      !received && row.expected !== null && row.expected < todayDate;
    if (!received && !overdue) {
      continue;
    }
    for (const tally of tallies(row.vendorId, anchor)) {
      tally.orders.add(row.poId);
      tally.ordered += row.quantity;
      tally.filled += Math.min(row.received, row.quantity);
    }
    if (overdue && row.received === 0 && !lateCounted.has(row.poId)) {
      // Nothing arrived by the expected day: one late delivery.
      lateCounted.add(row.poId);
      for (const tally of tallies(row.vendorId, anchor)) {
        tally.timed += 1;
      }
    }
    if (
      row.receivedAt &&
      row.receivedAt >= start &&
      row.receivedAt < end &&
      !leadCounted.has(row.poId)
    ) {
      leadCounted.add(row.poId);
      const from = row.confirmedAt ?? row.createdAt;
      const days = Math.max(
        0,
        Math.round((row.receivedAt.getTime() - from.getTime()) / 86_400_000),
      );
      byVendor.get(row.vendorId)?.leadDays.push(days);
    }
  }

  // 3. Bill accuracy: supplier bill lines priced like the order line.
  const billRows = await client
    .select({
      vendorId: paymentBills.vendorId,
      billDate: paymentBills.billDate,
      billed: paymentBillLines.unitPrice,
      ordered: purchaseOrderLines.unitPrice,
    })
    .from(paymentBillLines)
    .innerJoin(paymentBills, eq(paymentBills.id, paymentBillLines.billId))
    .innerJoin(
      purchaseOrderLines,
      eq(purchaseOrderLines.id, paymentBillLines.purchaseOrderLineId),
    )
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        notInArray(paymentBills.status, [BillStatus.DRAFT, BillStatus.VOIDED]),
        gte(paymentBills.billDate, start),
        lt(paymentBills.billDate, end),
        vendorFilter ? inArray(paymentBills.vendorId, vendorFilter) : undefined,
      ),
    );
  for (const row of billRows) {
    if (!row.vendorId) {
      continue;
    }
    const accurate =
      Math.abs(row.billed - row.ordered) <=
      Math.abs(row.ordered) * BILL_PRICE_TOLERANCE + 0.005;
    for (const tally of tallies(row.vendorId, row.billDate)) {
      tally.billLines += 1;
      if (accurate) {
        tally.accurateLines += 1;
      }
    }
  }

  // 4. Quote response: an invitation counts once the supplier answered, the
  //    answer deadline passed or the RFQ was closed.
  const invitations = await client
    .select({
      vendorId: purchaseRfqVendors.vendorId,
      invitedAt: purchaseRfqVendors.invitedAt,
      status: purchaseRfqVendors.status,
      rfqStatus: purchaseRfqs.status,
      responseDue: purchaseRfqs.responseDue,
    })
    .from(purchaseRfqVendors)
    .innerJoin(purchaseRfqs, eq(purchaseRfqs.id, purchaseRfqVendors.rfqId))
    .where(
      and(
        eq(purchaseRfqVendors.companyId, companyId),
        gte(purchaseRfqVendors.invitedAt, start),
        lt(purchaseRfqVendors.invitedAt, end),
        vendorFilter
          ? inArray(purchaseRfqVendors.vendorId, vendorFilter)
          : undefined,
      ),
    );
  for (const invitation of invitations) {
    const answered = invitation.status !== RfqVendorStatus.INVITED;
    const closed =
      invitation.rfqStatus !== RfqStatus.OPEN ||
      (invitation.responseDue !== null && invitation.responseDue < range.today);
    if (!answered && !closed) {
      continue;
    }
    for (const tally of tallies(invitation.vendorId, invitation.invitedAt)) {
      tally.invited += 1;
      if (answered) {
        tally.responded += 1;
      }
    }
  }

  const ids = [...new Set([...byVendor.keys(), ...(vendorFilter ?? [])])];
  const names =
    ids.length > 0
      ? await client
          .select({ id: contactPartners.id, name: contactPartners.name })
          .from(contactPartners)
          .where(
            and(
              eq(contactPartners.companyId, companyId),
              inArray(contactPartners.id, ids),
            ),
          )
      : [];
  const nameById = new Map(names.map((row) => [row.id, row.name]));

  const vendors = ids
    .filter((id) => nameById.has(id))
    .map((vendorId) => ({
      vendorId,
      vendorName: nameById.get(vendorId) ?? "",
      ...summarize(byVendor.get(vendorId) ?? emptyTally(), rules),
    }))
    .toSorted(
      (left, right) =>
        (left.score ?? 101) - (right.score ?? 101) ||
        left.vendorName.localeCompare(right.vendorName),
    );
  const series = [...byMonth.entries()]
    .toSorted(([left], [right]) => left.localeCompare(right))
    .map(([key, tally]) => {
      const summary = summarize(tally, rules);
      return {
        month: key,
        deliveries: summary.deliveries,
        onTimeRate: summary.onTimeRate,
        fillRate: summary.fillRate,
        score: summary.score,
      };
    });
  return { vendors, series };
}
