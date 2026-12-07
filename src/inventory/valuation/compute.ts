/**
 * Pure FIFO Valuation & Inventory Ageing Aggregation
 *
 * Groups strictly by currency (never summing different currencies),
 * classifies ageing buckets (0-30, 31-60, 61-90, 91-180, 180+ days),
 * and surfaces expiring-soon and expired cost layers.
 */

import {
  AGEING_BUCKETS,
  type AgeingBucket,
  type ExpiryStatus,
  type LotStatus,
  type LotTrackingType,
} from "../lots/enum";
import {
  classifyAgeingBucket,
  classifyExpiryStatus,
  computeAgeDays,
  fromQtyUnits,
  toQtyUnits,
} from "../lots/fifo";

export interface ValuationLotRow {
  id: string;
  warehouseId: string;
  warehouseName: string;
  warehouseCode: string;
  binId: string | null;
  binCode: string | null;
  productId: string;
  productName: string;
  productSku: string | null;
  trackingType: LotTrackingType;
  lotNumber: string;
  serialNumber: string | null;
  receivedAt: Date;
  expiresAt: string | null;
  remainingQty: number;
  unitCostCents: number;
  currency: string;
  status: LotStatus;
}

export interface AgeingBucketSummary {
  bucket: AgeingBucket;
  quantity: number;
  valueCents: number;
  lotCount: number;
}

export interface CurrencyValuationSummary {
  currency: string;
  totalQuantity: number;
  totalValueCents: number;
  openLotCount: number;
  expiringSoonLotCount: number;
  expiringSoonValueCents: number;
  expiredLotCount: number;
  expiredValueCents: number;
  ageingBuckets: AgeingBucketSummary[];
}

export interface WarehouseValuationSummary {
  warehouseId: string;
  warehouseName: string;
  warehouseCode: string;
  currency: string;
  totalQuantity: number;
  totalValueCents: number;
  lotCount: number;
  expiringSoonCount: number;
  expiredCount: number;
}

export interface ProductValuationSummary {
  productId: string;
  productName: string;
  productSku: string | null;
  warehouseId: string;
  warehouseName: string;
  currency: string;
  totalQuantity: number;
  totalValueCents: number;
  weightedUnitCostCents: number;
  lotCount: number;
  oldestReceivedAt: string;
  nearestExpiresAt: string | null;
  expiringSoonCount: number;
  expiredCount: number;
}

export interface ValuationLotOutput {
  id: string;
  warehouseId: string;
  warehouseName: string;
  binId: string | null;
  binCode: string | null;
  productId: string;
  productName: string;
  productSku: string | null;
  trackingType: LotTrackingType;
  lotNumber: string;
  serialNumber: string | null;
  receivedAt: string;
  expiresAt: string | null;
  remainingQty: number;
  unitCostCents: number;
  totalValueCents: number;
  currency: string;
  ageDays: number;
  ageingBucket: AgeingBucket;
  expiryStatus: ExpiryStatus;
  daysUntilExpiry: number | null;
  status: LotStatus;
}

export interface ComputedValuationReport {
  currencySummaries: CurrencyValuationSummary[];
  warehouseSummaries: WarehouseValuationSummary[];
  productSummaries: ProductValuationSummary[];
  lots: ValuationLotOutput[];
}

interface BucketAccumulator {
  qtyUnits: number;
  valueCents: number;
  lotCount: number;
}

interface CurrencyAccumulator {
  currency: string;
  qtyUnits: number;
  valueCents: number;
  openLotCount: number;
  expiringSoonLotCount: number;
  expiringSoonValueCents: number;
  expiredLotCount: number;
  expiredValueCents: number;
  buckets: Map<AgeingBucket, BucketAccumulator>;
}

interface WarehouseAccumulator {
  warehouseId: string;
  warehouseName: string;
  warehouseCode: string;
  currency: string;
  qtyUnits: number;
  valueCents: number;
  lotCount: number;
  expiringSoonCount: number;
  expiredCount: number;
}

interface ProductAccumulator {
  productId: string;
  productName: string;
  productSku: string | null;
  warehouseId: string;
  warehouseName: string;
  currency: string;
  qtyUnits: number;
  valueCents: number;
  lotCount: number;
  oldestReceivedAt: Date;
  nearestExpiresAt: string | null;
  expiringSoonCount: number;
  expiredCount: number;
}

function createEmptyBuckets(): Map<AgeingBucket, BucketAccumulator> {
  const map = new Map<AgeingBucket, BucketAccumulator>();
  for (const bucket of AGEING_BUCKETS) {
    map.set(bucket, { qtyUnits: 0, valueCents: 0, lotCount: 0 });
  }
  return map;
}

export function computeValuationReport(opts: {
  rows: readonly ValuationLotRow[];
  asOfDateIso: string;
  expiringWithinDays: number;
}): ComputedValuationReport {
  const currencyMap = new Map<string, CurrencyAccumulator>();
  const warehouseMap = new Map<string, WarehouseAccumulator>();
  const productMap = new Map<string, ProductAccumulator>();
  const lots: ValuationLotOutput[] = [];

  for (const row of opts.rows) {
    const qtyUnits = toQtyUnits(row.remainingQty) ?? 0;
    if (qtyUnits <= 0 || row.status === "DEPLETED") {
      continue;
    }

    const currency = row.currency.toUpperCase();
    const totalValueCents = Math.round(row.remainingQty * row.unitCostCents);
    const ageDays = computeAgeDays(row.receivedAt, opts.asOfDateIso);
    const ageingBucket = classifyAgeingBucket(ageDays);
    const { expiryStatus, daysUntilExpiry } = classifyExpiryStatus(
      row.expiresAt,
      opts.asOfDateIso,
      opts.expiringWithinDays,
      row.status,
    );

    lots.push({
      id: row.id,
      warehouseId: row.warehouseId,
      warehouseName: row.warehouseName,
      binId: row.binId,
      binCode: row.binCode,
      productId: row.productId,
      productName: row.productName,
      productSku: row.productSku,
      trackingType: row.trackingType,
      lotNumber: row.lotNumber,
      serialNumber: row.serialNumber,
      receivedAt: row.receivedAt.toISOString(),
      expiresAt: row.expiresAt,
      remainingQty: row.remainingQty,
      unitCostCents: row.unitCostCents,
      totalValueCents,
      currency,
      ageDays,
      ageingBucket,
      expiryStatus,
      daysUntilExpiry,
      status: row.status,
    });

    // Currency summary
    let curr = currencyMap.get(currency);
    if (!curr) {
      curr = {
        currency,
        qtyUnits: 0,
        valueCents: 0,
        openLotCount: 0,
        expiringSoonLotCount: 0,
        expiringSoonValueCents: 0,
        expiredLotCount: 0,
        expiredValueCents: 0,
        buckets: createEmptyBuckets(),
      };
      currencyMap.set(currency, curr);
    }
    curr.qtyUnits += qtyUnits;
    curr.valueCents += totalValueCents;
    curr.openLotCount += 1;
    if (expiryStatus === "EXPIRING_SOON") {
      curr.expiringSoonLotCount += 1;
      curr.expiringSoonValueCents += totalValueCents;
    } else if (expiryStatus === "EXPIRED") {
      curr.expiredLotCount += 1;
      curr.expiredValueCents += totalValueCents;
    }
    const bucketAcc = curr.buckets.get(ageingBucket);
    if (bucketAcc) {
      bucketAcc.qtyUnits += qtyUnits;
      bucketAcc.valueCents += totalValueCents;
      bucketAcc.lotCount += 1;
    }

    // Warehouse summary (grouped by warehouse + currency)
    const whKey = `${row.warehouseId}::${currency}`;
    let wh = warehouseMap.get(whKey);
    if (!wh) {
      wh = {
        warehouseId: row.warehouseId,
        warehouseName: row.warehouseName,
        warehouseCode: row.warehouseCode,
        currency,
        qtyUnits: 0,
        valueCents: 0,
        lotCount: 0,
        expiringSoonCount: 0,
        expiredCount: 0,
      };
      warehouseMap.set(whKey, wh);
    }
    wh.qtyUnits += qtyUnits;
    wh.valueCents += totalValueCents;
    wh.lotCount += 1;
    if (expiryStatus === "EXPIRING_SOON") {
      wh.expiringSoonCount += 1;
    } else if (expiryStatus === "EXPIRED") {
      wh.expiredCount += 1;
    }

    // Product summary (grouped by product + warehouse + currency)
    const prodKey = `${row.productId}::${row.warehouseId}::${currency}`;
    let prod = productMap.get(prodKey);
    if (!prod) {
      prod = {
        productId: row.productId,
        productName: row.productName,
        productSku: row.productSku,
        warehouseId: row.warehouseId,
        warehouseName: row.warehouseName,
        currency,
        qtyUnits: 0,
        valueCents: 0,
        lotCount: 0,
        oldestReceivedAt: row.receivedAt,
        nearestExpiresAt: row.expiresAt,
        expiringSoonCount: 0,
        expiredCount: 0,
      };
      productMap.set(prodKey, prod);
    }
    prod.qtyUnits += qtyUnits;
    prod.valueCents += totalValueCents;
    prod.lotCount += 1;
    if (row.receivedAt.getTime() < prod.oldestReceivedAt.getTime()) {
      prod.oldestReceivedAt = row.receivedAt;
    }
    if (
      row.expiresAt !== null &&
      (prod.nearestExpiresAt === null || row.expiresAt < prod.nearestExpiresAt)
    ) {
      prod.nearestExpiresAt = row.expiresAt;
    }
    if (expiryStatus === "EXPIRING_SOON") {
      prod.expiringSoonCount += 1;
    } else if (expiryStatus === "EXPIRED") {
      prod.expiredCount += 1;
    }
  }

  const currencySummaries: CurrencyValuationSummary[] = [
    ...currencyMap.values(),
  ]
    .toSorted((a, b) => a.currency.localeCompare(b.currency))
    .map((curr) => ({
      currency: curr.currency,
      totalQuantity: fromQtyUnits(curr.qtyUnits),
      totalValueCents: curr.valueCents,
      openLotCount: curr.openLotCount,
      expiringSoonLotCount: curr.expiringSoonLotCount,
      expiringSoonValueCents: curr.expiringSoonValueCents,
      expiredLotCount: curr.expiredLotCount,
      expiredValueCents: curr.expiredValueCents,
      ageingBuckets: AGEING_BUCKETS.map((bucket) => {
        const acc = curr.buckets.get(bucket);
        return {
          bucket,
          quantity: fromQtyUnits(acc?.qtyUnits ?? 0),
          valueCents: acc?.valueCents ?? 0,
          lotCount: acc?.lotCount ?? 0,
        };
      }),
    }));

  const warehouseSummaries: WarehouseValuationSummary[] = [
    ...warehouseMap.values(),
  ]
    .toSorted((a, b) =>
      `${a.warehouseCode}:${a.currency}`.localeCompare(
        `${b.warehouseCode}:${b.currency}`,
      ),
    )
    .map((wh) => ({
      warehouseId: wh.warehouseId,
      warehouseName: wh.warehouseName,
      warehouseCode: wh.warehouseCode,
      currency: wh.currency,
      totalQuantity: fromQtyUnits(wh.qtyUnits),
      totalValueCents: wh.valueCents,
      lotCount: wh.lotCount,
      expiringSoonCount: wh.expiringSoonCount,
      expiredCount: wh.expiredCount,
    }));

  const productSummaries: ProductValuationSummary[] = [...productMap.values()]
    .toSorted((a, b) =>
      `${a.productName}:${a.warehouseName}:${a.currency}`.localeCompare(
        `${b.productName}:${b.warehouseName}:${b.currency}`,
      ),
    )
    .map((prod) => {
      const totalQuantity = fromQtyUnits(prod.qtyUnits);
      return {
        productId: prod.productId,
        productName: prod.productName,
        productSku: prod.productSku,
        warehouseId: prod.warehouseId,
        warehouseName: prod.warehouseName,
        currency: prod.currency,
        totalQuantity,
        totalValueCents: prod.valueCents,
        weightedUnitCostCents:
          totalQuantity > 0 ? Math.round(prod.valueCents / totalQuantity) : 0,
        lotCount: prod.lotCount,
        oldestReceivedAt: prod.oldestReceivedAt.toISOString(),
        nearestExpiresAt: prod.nearestExpiresAt,
        expiringSoonCount: prod.expiringSoonCount,
        expiredCount: prod.expiredCount,
      };
    });

  return {
    currencySummaries,
    warehouseSummaries,
    productSummaries,
    lots,
  };
}
