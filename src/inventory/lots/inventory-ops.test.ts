/**
 * Unit + Isolated PGlite DB Integration Tests for:
 * - Warehouse Bins (r176)
 * - Batch/Lot & Unique Serial Tracking (r170, r171)
 * - Expiration Date Warnings (r172)
 * - Deterministic FIFO Cost Layer Consumption (r169)
 * - FIFO Valuation & Inventory Ageing Buckets 0-30/31-60/61-90/91-180/180+ (r180)
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";

import type { InventoryBinCreateRepository as InventoryBinCreateRepositoryType } from "../bins/create/repository";
import type { InventoryBinsListRepository as InventoryBinsListRepositoryType } from "../bins/list/repository";
import { stockLevels, stockMovements } from "../db";
import { LEDGER_TEST_TABLES_SQL } from "../stock/ledger-test-schema";
import {
  computeValuationReport,
  type ValuationLotRow,
} from "../valuation/compute";
import type { InventoryValuationRepository as InventoryValuationRepositoryType } from "../valuation/repository";
import type { InventoryLotConsumeFifoRepository as InventoryLotConsumeFifoRepositoryType } from "./consume-fifo/repository";
import { inventoryCostLots, inventoryFifoAllocations } from "./db";
import {
  allocateFifoLayers,
  classifyAgeingBucket,
  classifyExpiryStatus,
  computeAgeDays,
  type FifoLotInput,
} from "./fifo";
import type { InventoryLotsListRepository as InventoryLotsListRepositoryType } from "./list/repository";
import type { InventoryLotReceiveRepository as InventoryLotReceiveRepositoryType } from "./receive/repository";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let InventoryBinCreateRepository: typeof InventoryBinCreateRepositoryType;
let InventoryBinsListRepository: typeof InventoryBinsListRepositoryType;
let InventoryLotReceiveRepository: typeof InventoryLotReceiveRepositoryType;
let InventoryLotConsumeFifoRepository: typeof InventoryLotConsumeFifoRepositoryType;
let InventoryLotsListRepository: typeof InventoryLotsListRepositoryType;
let InventoryValuationRepository: typeof InventoryValuationRepositoryType;

const logger = createEndpointLogger(false, defaultLocale);

const companyA = crypto.randomUUID();
const companyB = crypto.randomUUID();
const accountantA = crypto.randomUUID();
const viewerA = crypto.randomUUID();
const accountantB = crypto.randomUUID();
const warehouseA = crypto.randomUUID();
const warehouseB = crypto.randomUUID();
const productA = crypto.randomUUID();
const productSerial = crypto.randomUUID();
const productB = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY
    );
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY,
      name text NOT NULL DEFAULT 'Fixture Co',
      currency text,
      country text,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE IF NOT EXISTS company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      user_id uuid NOT NULL,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS warehouses (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE cascade,
      name text NOT NULL,
      code text NOT NULL,
      address text,
      negative_stock_policy text NOT NULL DEFAULT 'BLOCK',
      is_active boolean NOT NULL DEFAULT true,
      is_default boolean NOT NULL DEFAULT false,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS catalog_products (
      id uuid PRIMARY KEY,
      company_id uuid REFERENCES companies(id) ON DELETE set null,
      owner_user_id uuid NOT NULL REFERENCES users(id) ON DELETE restrict,
      name text NOT NULL,
      sku text,
      type text NOT NULL DEFAULT 'PHYSICAL',
      base_price numeric(16,6) NOT NULL DEFAULT 0,
      currency text NOT NULL DEFAULT 'EUR',
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS stock_levels (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE cascade,
      product_id uuid NOT NULL REFERENCES catalog_products(id) ON DELETE cascade,
      quantity_on_hand numeric(12,4) NOT NULL DEFAULT 0,
      quantity_reserved numeric(12,4) NOT NULL DEFAULT 0,
      quantity_on_order numeric(12,4) NOT NULL DEFAULT 0,
      reorder_point numeric(12,4),
      reorder_quantity numeric(12,4),
      unit_cost numeric(12,4),
      updated_at timestamp DEFAULT now() NOT NULL,
      UNIQUE (warehouse_id, product_id)
    );
    CREATE TABLE IF NOT EXISTS stock_movements (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE cascade,
      product_id uuid NOT NULL REFERENCES catalog_products(id) ON DELETE cascade,
      type text NOT NULL,
      quantity numeric(12,4) NOT NULL,
      unit_cost numeric(12,4),
      reference text,
      source_id uuid,
      source_type text,
      notes text,
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE restrict,
      created_at timestamp DEFAULT now() NOT NULL,
      journal_entry_id uuid
    );
    CREATE TABLE IF NOT EXISTS warehouse_bins (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE cascade,
      warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE cascade,
      code text NOT NULL,
      zone text,
      aisle text,
      shelf text,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      UNIQUE (warehouse_id, code)
    );
    CREATE TABLE IF NOT EXISTS inventory_cost_lots (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE restrict,
      warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE restrict,
      product_id uuid NOT NULL REFERENCES catalog_products(id) ON DELETE restrict,
      bin_id uuid REFERENCES warehouse_bins(id) ON DELETE set null,
      tracking_type text NOT NULL DEFAULT 'BATCH_LOT',
      lot_number text NOT NULL,
      serial_number text,
      received_at timestamp DEFAULT now() NOT NULL,
      expires_at date,
      initial_qty numeric(12,4) NOT NULL CHECK (initial_qty > 0),
      remaining_qty numeric(12,4) NOT NULL CHECK (remaining_qty >= 0 AND remaining_qty <= initial_qty),
      unit_cost_cents integer NOT NULL CHECK (unit_cost_cents >= 0),
      currency text NOT NULL,
      functional_unit_cost numeric(14,4),
      source_reference text,
      status text NOT NULL DEFAULT 'OPEN',
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE restrict,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      CHECK (tracking_type <> 'SERIAL' OR (initial_qty = 1 AND serial_number IS NOT NULL AND length(btrim(serial_number)) > 0))
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_inventory_cost_lots_company_product_serial
      ON inventory_cost_lots (company_id, product_id, serial_number)
      WHERE serial_number IS NOT NULL;
    CREATE TABLE IF NOT EXISTS inventory_fifo_allocations (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE restrict,
      lot_id uuid NOT NULL REFERENCES inventory_cost_lots(id) ON DELETE restrict,
      warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE restrict,
      product_id uuid NOT NULL REFERENCES catalog_products(id) ON DELETE restrict,
      movement_reference text NOT NULL,
      issued_at timestamp DEFAULT now() NOT NULL,
      quantity_issued numeric(12,4) NOT NULL CHECK (quantity_issued > 0),
      unit_cost_cents integer NOT NULL CHECK (unit_cost_cents >= 0),
      total_cost_cents integer NOT NULL CHECK (total_cost_cents >= 0),
      currency text NOT NULL,
      idempotency_key text NOT NULL,
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE restrict,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_inventory_fifo_alloc_company_idem_lot
      ON inventory_fifo_allocations (company_id, idempotency_key, lot_id);
    ${LEDGER_TEST_TABLES_SQL}
  `);

  await pg.query(
    `INSERT INTO users (id) VALUES ($1), ($2), ($3)`,
    [accountantA, viewerA, accountantB],
  );
  await pg.query(
    `INSERT INTO companies (id, name, currency, country, is_active) VALUES
      ($1, 'Alpha Logistics SK', 'EUR', 'SK', true),
      ($2, 'Beta Warehousing US', 'USD', 'US', true)`,
    [companyA, companyB],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ($1, $2, $3, true),
      ($1, $4, $5, true),
      ($6, $7, $3, true)`,
    [
      companyA,
      accountantA,
      CompanyMemberRole.ACCOUNTANT,
      viewerA,
      CompanyMemberRole.VIEWER,
      companyB,
      accountantB,
    ],
  );
  await pg.query(
    `INSERT INTO warehouses (id, company_id, name, code, negative_stock_policy, is_active) VALUES
      ($1, $3, 'Bratislava Central', 'WH-BA', 'BLOCK', true),
      ($2, $4, 'Austin Hub', 'WH-TX', 'BLOCK', true)`,
    [warehouseA, warehouseB, companyA, companyB],
  );
  await pg.query(
    `INSERT INTO catalog_products (id, company_id, owner_user_id, name, sku, currency) VALUES
      ($1, $4, $6, 'Specialty Coffee Beans 1kg', 'COF-1KG', 'EUR'),
      ($2, $4, $6, 'Industrial Barcode Scanner', 'SCN-900', 'EUR'),
      ($3, $5, $7, 'Foreign Warehouse Widget', 'WGT-US', 'USD')`,
    [
      productA,
      productSerial,
      productB,
      companyA,
      companyB,
      accountantA,
      accountantB,
    ],
  );

  ({ InventoryBinCreateRepository } = await import("../bins/create/repository"));
  ({ InventoryBinsListRepository } = await import("../bins/list/repository"));
  ({ InventoryLotReceiveRepository } = await import("./receive/repository"));
  ({ InventoryLotConsumeFifoRepository } = await import(
    "./consume-fifo/repository"
  ));
  ({ InventoryLotsListRepository } = await import("./list/repository"));
  ({ InventoryValuationRepository } = await import("../valuation/repository"));
});

afterAll(async () => {
  await pg.close();
});

describe("Pure FIFO allocation, ageing buckets & expiry math", () => {
  it("consumes Layer 1 (5 @ 10.00) + Layer 2 (2 @ 15.00) = 80.00 COGS deterministically", () => {
    const lots: FifoLotInput[] = [
      // Deliberately out of order to verify deterministic sort
      {
        id: "lot-2",
        lotNumber: "LOT-002",
        serialNumber: null,
        receivedAt: new Date("2026-02-10T10:00:00.000Z"),
        createdAt: new Date("2026-02-10T10:00:00.000Z"),
        expiresAt: "2026-12-31",
        remainingQty: 5,
        unitCostCents: 1500,
        currency: "EUR",
        status: "OPEN",
      },
      {
        id: "lot-1",
        lotNumber: "LOT-001",
        serialNumber: null,
        receivedAt: new Date("2026-01-10T10:00:00.000Z"),
        createdAt: new Date("2026-01-10T10:00:00.000Z"),
        expiresAt: "2026-12-31",
        remainingQty: 5,
        unitCostCents: 1000,
        currency: "EUR",
        status: "OPEN",
      },
    ];

    const result = allocateFifoLayers({
      lots,
      requestedQty: 7,
      asOfDate: "2026-03-01",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.totalQuantityIssued).toBe(7);
    expect(result.totalCostCents).toBe(8000);
    expect(result.weightedUnitCostCents).toBe(1143);
    expect(result.slices).toHaveLength(2);
    expect(result.slices[0]).toMatchObject({
      lotId: "lot-1",
      quantityIssued: 5,
      remainingAfter: 0,
      newStatus: "DEPLETED",
      unitCostCents: 1000,
      totalCostCents: 5000,
    });
    expect(result.slices[1]).toMatchObject({
      lotId: "lot-2",
      quantityIssued: 2,
      remainingAfter: 3,
      newStatus: "OPEN",
      unitCostCents: 1500,
      totalCostCents: 3000,
    });
  });

  it("excludes QUARANTINED and expired lots by default and rejects insufficient quantity", () => {
    const lots: FifoLotInput[] = [
      {
        id: "lot-quarantined",
        lotNumber: "LOT-Q",
        serialNumber: null,
        receivedAt: new Date("2026-01-01T00:00:00.000Z"),
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        expiresAt: "2026-12-31",
        remainingQty: 10,
        unitCostCents: 900,
        currency: "EUR",
        status: "QUARANTINED",
      },
      {
        id: "lot-expired",
        lotNumber: "LOT-EXP",
        serialNumber: null,
        receivedAt: new Date("2026-01-02T00:00:00.000Z"),
        createdAt: new Date("2026-01-02T00:00:00.000Z"),
        expiresAt: "2026-02-01",
        remainingQty: 5,
        unitCostCents: 800,
        currency: "EUR",
        status: "OPEN",
      },
      {
        id: "lot-good",
        lotNumber: "LOT-GOOD",
        serialNumber: null,
        receivedAt: new Date("2026-01-05T00:00:00.000Z"),
        createdAt: new Date("2026-01-05T00:00:00.000Z"),
        expiresAt: "2026-06-01",
        remainingQty: 4,
        unitCostCents: 1200,
        currency: "EUR",
        status: "OPEN",
      },
    ];

    const denied = allocateFifoLayers({
      lots,
      requestedQty: 5,
      asOfDate: "2026-03-01",
    });
    expect(denied.ok).toBe(false);
    if (!denied.ok) {
      expect(denied.reason).toBe("insufficientQuantity");
      expect(denied.availableQty).toBe(4);
    }

    // Opt-in includeExpired allows consuming expired lot (still never QUARANTINED)
    const optedIn = allocateFifoLayers({
      lots,
      requestedQty: 6,
      asOfDate: "2026-03-01",
      includeExpired: true,
    });
    expect(optedIn.ok).toBe(true);
    if (optedIn.ok) {
      expect(optedIn.slices.map((s) => s.lotId)).toEqual([
        "lot-expired",
        "lot-good",
      ]);
      expect(optedIn.totalCostCents).toBe(5 * 800 + 1 * 1200);
    }
  });

  it("classifies ageing buckets (0-30, 31-60, 61-90, 91-180, 180+), expiry flags, and separates currencies", () => {
    expect(classifyAgeingBucket(0)).toBe("0-30");
    expect(classifyAgeingBucket(30)).toBe("0-30");
    expect(classifyAgeingBucket(31)).toBe("31-60");
    expect(classifyAgeingBucket(60)).toBe("31-60");
    expect(classifyAgeingBucket(61)).toBe("61-90");
    expect(classifyAgeingBucket(90)).toBe("61-90");
    expect(classifyAgeingBucket(91)).toBe("91-180");
    expect(classifyAgeingBucket(180)).toBe("91-180");
    expect(classifyAgeingBucket(181)).toBe("180+");

    const asOf = "2026-07-01";
    expect(computeAgeDays(new Date("2026-06-20T00:00:00.000Z"), asOf)).toBe(11);
    expect(
      classifyExpiryStatus("2026-06-30", asOf, 30, "OPEN").expiryStatus,
    ).toBe("EXPIRED");
    expect(
      classifyExpiryStatus("2026-07-20", asOf, 30, "OPEN").expiryStatus,
    ).toBe("EXPIRING_SOON");
    expect(
      classifyExpiryStatus("2026-09-01", asOf, 30, "OPEN").expiryStatus,
    ).toBe("OK");
    expect(classifyExpiryStatus(null, asOf, 30, "OPEN").expiryStatus).toBe(
      "NONE",
    );

    const rows: ValuationLotRow[] = [
      {
        id: "l-0-30",
        warehouseId: warehouseA,
        warehouseName: "WH",
        warehouseCode: "WH-1",
        binId: null,
        binCode: null,
        productId: productA,
        productName: "Coffee",
        productSku: "COF",
        trackingType: "BATCH_LOT",
        lotNumber: "L1",
        serialNumber: null,
        receivedAt: new Date("2026-06-15T00:00:00.000Z"), // 16d -> 0-30
        expiresAt: "2026-07-15", // expiring soon (14d)
        remainingQty: 2,
        unitCostCents: 1000,
        currency: "EUR",
        status: "OPEN",
      },
      {
        id: "l-31-60",
        warehouseId: warehouseA,
        warehouseName: "WH",
        warehouseCode: "WH-1",
        binId: null,
        binCode: null,
        productId: productA,
        productName: "Coffee",
        productSku: "COF",
        trackingType: "BATCH_LOT",
        lotNumber: "L2",
        serialNumber: null,
        receivedAt: new Date("2026-05-15T00:00:00.000Z"), // 47d -> 31-60
        expiresAt: "2026-06-01", // expired (-30d)
        remainingQty: 3,
        unitCostCents: 1200,
        currency: "EUR",
        status: "OPEN",
      },
      {
        id: "l-61-90",
        warehouseId: warehouseA,
        warehouseName: "WH",
        warehouseCode: "WH-1",
        binId: null,
        binCode: null,
        productId: productA,
        productName: "Coffee",
        productSku: "COF",
        trackingType: "BATCH_LOT",
        lotNumber: "L3",
        serialNumber: null,
        receivedAt: new Date("2026-04-20T00:00:00.000Z"), // 72d -> 61-90
        expiresAt: null,
        remainingQty: 1,
        unitCostCents: 1500,
        currency: "EUR",
        status: "OPEN",
      },
      {
        id: "l-91-180",
        warehouseId: warehouseA,
        warehouseName: "WH",
        warehouseCode: "WH-1",
        binId: null,
        binCode: null,
        productId: productA,
        productName: "Coffee",
        productSku: "COF",
        trackingType: "BATCH_LOT",
        lotNumber: "L4",
        serialNumber: null,
        receivedAt: new Date("2026-02-01T00:00:00.000Z"), // 150d -> 91-180
        expiresAt: null,
        remainingQty: 4,
        unitCostCents: 500,
        currency: "EUR",
        status: "OPEN",
      },
      {
        id: "l-180-plus-usd",
        warehouseId: warehouseA,
        warehouseName: "WH",
        warehouseCode: "WH-1",
        binId: null,
        binCode: null,
        productId: productA,
        productName: "Coffee",
        productSku: "COF",
        trackingType: "BATCH_LOT",
        lotNumber: "L5-USD",
        serialNumber: null,
        receivedAt: new Date("2025-11-01T00:00:00.000Z"), // 242d -> 180+
        expiresAt: null,
        remainingQty: 5,
        unitCostCents: 2000,
        currency: "USD",
        status: "OPEN",
      },
    ];

    const report = computeValuationReport({
      rows,
      asOfDateIso: asOf,
      expiringWithinDays: 30,
    });

    // Must never sum EUR and USD together
    expect(report.currencySummaries).toHaveLength(2);
    const eur = report.currencySummaries.find((c) => c.currency === "EUR");
    const usd = report.currencySummaries.find((c) => c.currency === "USD");
    expect(eur?.totalQuantity).toBe(10);
    expect(eur?.totalValueCents).toBe(2000 + 3600 + 1500 + 2000);
    expect(eur?.expiringSoonLotCount).toBe(1);
    expect(eur?.expiringSoonValueCents).toBe(2000);
    expect(eur?.expiredLotCount).toBe(1);
    expect(eur?.expiredValueCents).toBe(3600);
    expect(
      eur?.ageingBuckets.map((b) => ({
        bucket: b.bucket,
        qty: b.quantity,
        val: b.valueCents,
      })),
    ).toEqual([
      { bucket: "0-30", qty: 2, val: 2000 },
      { bucket: "31-60", qty: 3, val: 3600 },
      { bucket: "61-90", qty: 1, val: 1500 },
      { bucket: "91-180", qty: 4, val: 2000 },
      { bucket: "180+", qty: 0, val: 0 },
    ]);

    expect(usd?.totalQuantity).toBe(5);
    expect(usd?.totalValueCents).toBe(10000);
    expect(
      usd?.ageingBuckets.find((b) => b.bucket === "180+")?.valueCents,
    ).toBe(10000);
  });
});

describe("Isolated PGlite DB Integration: Bins, Lots, Serials, FIFO & Valuation", () => {
  let binIdA = "";
  let lot1Id = "";
  let lot2Id = "";

  it("creates warehouse bins, enforces unique (warehouseId, code), and isolates tenants", async () => {
    const created = await InventoryBinCreateRepository.createBin(
      {
        warehouseId: warehouseA,
        code: "A-01-S1",
        zone: "Ambient",
        aisle: "01",
        shelf: "S1",
        isActive: true,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    binIdA = created.data.id;
    expect(created.data.codeOut).toBe("A-01-S1");

    // Duplicate bin code in same warehouse -> CONFLICT
    const dup = await InventoryBinCreateRepository.createBin(
      {
        warehouseId: warehouseA,
        code: "A-01-S1",
        isActive: true,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(dup.success).toBe(false);
    if (!dup.success) {
      expect(dup.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // VIEWER cannot create bins
    const viewerCreate = await InventoryBinCreateRepository.createBin(
      { warehouseId: warehouseA, code: "A-02", isActive: true },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerCreate.success).toBe(false);
    if (!viewerCreate.success) {
      expect(viewerCreate.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Foreign company cannot read companyA bins
    const foreignList = await InventoryBinsListRepository.listBins(
      { companyId: companyA },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignList.success).toBe(false);
    if (!foreignList.success) {
      expect(foreignList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
  });

  it("enforces serial number rules (qty === 1, non-empty, unique per company+product)", async () => {
    const badQty = await InventoryLotReceiveRepository.receiveLot(
      {
        warehouseId: warehouseA,
        productId: productSerial,
        trackingType: "SERIAL",
        lotNumber: "SER-BATCH-1",
        serialNumber: "SN-900-001",
        quantity: 2,
        unitCostCents: 25000,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(badQty.success).toBe(false);
    if (!badQty.success) {
      expect(badQty.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    const okSerial = await InventoryLotReceiveRepository.receiveLot(
      {
        warehouseId: warehouseA,
        productId: productSerial,
        binId: binIdA,
        trackingType: "SERIAL",
        lotNumber: "SER-BATCH-1",
        serialNumber: "SN-900-001",
        quantity: 1,
        unitCostCents: 25000,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(okSerial.success).toBe(true);

    // Duplicate serial on same (companyId, productId) -> CONFLICT
    const dupSerial = await InventoryLotReceiveRepository.receiveLot(
      {
        warehouseId: warehouseA,
        productId: productSerial,
        trackingType: "SERIAL",
        lotNumber: "SER-BATCH-2",
        serialNumber: "SN-900-001",
        quantity: 1,
        unitCostCents: 26000,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(dupSerial.success).toBe(false);
    if (!dupSerial.success) {
      expect(dupSerial.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }
  });

  it("receives 2 FIFO layers, consumes 7 deterministically, updates stock_levels + movements, and replays idempotently", async () => {
    const r1 = await InventoryLotReceiveRepository.receiveLot(
      {
        warehouseId: warehouseA,
        productId: productA,
        binId: binIdA,
        trackingType: "BATCH_LOT",
        lotNumber: "LOT-2026-01",
        quantity: 5,
        unitCostCents: 1000,
        currency: "EUR",
        receivedAt: "2026-01-10T09:00:00.000Z",
        expiresAt: "2026-06-30",
        sourceReference: "PO-001",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(r1.success).toBe(true);
    if (!r1.success) {
      return;
    }
    lot1Id = r1.data.id;

    const r2 = await InventoryLotReceiveRepository.receiveLot(
      {
        warehouseId: warehouseA,
        productId: productA,
        binId: binIdA,
        trackingType: "BATCH_LOT",
        lotNumber: "LOT-2026-02",
        quantity: 5,
        unitCostCents: 1500,
        currency: "EUR",
        receivedAt: "2026-02-15T09:00:00.000Z",
        expiresAt: "2026-03-20", // Expiring soon as of 2026-03-01
        sourceReference: "PO-002",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(r2.success).toBe(true);
    if (!r2.success) {
      return;
    }
    lot2Id = r2.data.id;
    expect(r2.data.quantityOnHand).toBe(10);

    const consumed = await InventoryLotConsumeFifoRepository.consumeFifo(
      {
        warehouseId: warehouseA,
        productId: productA,
        quantity: 7,
        movementReference: "SO-2026-100",
        idempotencyKey: "fifo-so-2026-100",
        issuedAt: "2026-03-01T12:00:00.000Z",
        includeExpired: false,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(consumed.success).toBe(true);
    if (!consumed.success) {
      return;
    }
    expect(consumed.data.idempotentReplay).toBe(false);
    expect(consumed.data.totalQuantityIssued).toBe(7);
    expect(consumed.data.totalCostCents).toBe(8000);
    expect(consumed.data.weightedUnitCostCents).toBe(1143);
    expect(consumed.data.slices).toHaveLength(2);
    expect(consumed.data.slices[0]?.lotId).toBe(lot1Id);
    expect(consumed.data.slices[0]?.newStatus).toBe("DEPLETED");
    expect(consumed.data.slices[1]?.lotId).toBe(lot2Id);
    expect(consumed.data.slices[1]?.remainingAfter).toBe(3);

    // Verify DB state: stock_levels = 3, lot1 DEPLETED (0), lot2 OPEN (3)
    const [level] = await testDb
      .select()
      .from(stockLevels)
      .where(
        and(
          eq(stockLevels.warehouseId, warehouseA),
          eq(stockLevels.productId, productA),
        ),
      );
    expect(level?.quantityOnHand).toBe(3);

    const [dbLot1] = await testDb
      .select()
      .from(inventoryCostLots)
      .where(eq(inventoryCostLots.id, lot1Id));
    expect(dbLot1?.remainingQty).toBe(0);
    expect(dbLot1?.status).toBe("DEPLETED");

    const [dbLot2] = await testDb
      .select()
      .from(inventoryCostLots)
      .where(eq(inventoryCostLots.id, lot2Id));
    expect(dbLot2?.remainingQty).toBe(3);
    expect(dbLot2?.status).toBe("OPEN");

    // Idempotent replay: must NOT decrement stock or create duplicate allocations
    const replay = await InventoryLotConsumeFifoRepository.consumeFifo(
      {
        warehouseId: warehouseA,
        productId: productA,
        quantity: 7,
        movementReference: "SO-2026-100",
        idempotencyKey: "fifo-so-2026-100",
        issuedAt: "2026-03-01T12:00:00.000Z",
        includeExpired: false,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(replay.success).toBe(true);
    if (replay.success) {
      expect(replay.data.idempotentReplay).toBe(true);
      expect(replay.data.totalCostCents).toBe(8000);
    }

    const allocs = await testDb
      .select()
      .from(inventoryFifoAllocations)
      .where(eq(inventoryFifoAllocations.idempotencyKey, "fifo-so-2026-100"));
    expect(allocs).toHaveLength(2);

    const movements = await testDb
      .select()
      .from(stockMovements)
      .where(
        and(
          eq(stockMovements.warehouseId, warehouseA),
          eq(stockMovements.productId, productA),
        ),
      );
    expect(movements).toHaveLength(3); // 2 RECEIPT + 1 ISSUE
  });

  it("reports accurate FIFO valuation, ageing buckets, and expiring-soon filters", async () => {
    const expiringList = await InventoryLotsListRepository.listLots(
      {
        companyId: companyA,
        expiringWithinDays: 30,
        asOfDate: "2026-03-01",
      },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(expiringList.success).toBe(true);
    if (expiringList.success) {
      expect(expiringList.data.canWrite).toBe(false);
      expect(expiringList.data.lots.some((l) => l.id === lot2Id)).toBe(true);
      expect(expiringList.data.expiringCount).toBeGreaterThan(0);
      expect(expiringList.data.openCount).toBeGreaterThanOrEqual(
        expiringList.data.expiringCount,
      );
    }

    const valuation = await InventoryValuationRepository.getValuation(
      {
        companyId: companyA,
        asOfDate: "2026-03-01",
        expiringWithinDays: 30,
      },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(valuation.success).toBe(true);
    if (!valuation.success) {
      return;
    }
    const eur = valuation.data.currencySummaries.find(
      (c) => c.currency === "EUR",
    );
    // Remaining: 3 * 1500 (lot2) + 1 * 25000 (serial) = 29500 cents
    expect(eur?.totalValueCents).toBe(29500);
    expect(eur?.expiringSoonLotCount).toBe(1);
    expect(eur?.expiringSoonValueCents).toBe(4500);
  });
});
