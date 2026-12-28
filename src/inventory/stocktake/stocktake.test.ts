/**
 * Isolated PGlite DB Integration Tests for As-Of Stocktaking & GL Variance Posting (r51)
 *
 * Verifies:
 * - Session creation (STK-YYYY-NNNN) snapshotting live stock levels & cost lots
 * - Atomic posting of ADJUSTMENT stock_movements, stock_levels, linked cost lots
 * - Balanced GL journal entries for both Shortage (Dr Variance / Cr Inventory Asset)
 *   and Surplus (Dr Inventory Asset / Cr Variance)
 * - Idempotent replay via idempotencyKey without double-adjusting stock or GL
 * - Closed accounting period rejection (409 CONFLICT) with zero partial writes
 * - Cross-company 403 isolation and VIEWER read-only enforcement
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { and, asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import { stockLevels, stockMovements } from "../db";
import { inventoryCostLots } from "../lots/db";
import type { InventoryStocktakePostRepository as InventoryStocktakePostRepositoryType } from "./[sessionId]/post/repository";
import type { InventoryStocktakeCreateRepository as InventoryStocktakeCreateRepositoryType } from "./create/repository";
import { inventoryStocktakeSessions } from "./db";
import type { InventoryStocktakeListRepository as InventoryStocktakeListRepositoryType } from "./list/repository";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let InventoryStocktakeCreateRepository: typeof InventoryStocktakeCreateRepositoryType;
let InventoryStocktakeListRepository: typeof InventoryStocktakeListRepositoryType;
let InventoryStocktakePostRepository: typeof InventoryStocktakePostRepositoryType;

const logger = createEndpointLogger(false, defaultLocale);

const companyA = crypto.randomUUID();
const companyB = crypto.randomUUID();
const accountantA = crypto.randomUUID();
const viewerA = crypto.randomUUID();
const accountantB = crypto.randomUUID();

const warehouseA = crypto.randomUUID();
const productShort = crypto.randomUUID();
const productSurplus = crypto.randomUUID();
const productSerial = crypto.randomUUID();
const productForeign = crypto.randomUUID();
const lotShortId = crypto.randomUUID();
const lotUsdId = crypto.randomUUID();
const lotSerialId = crypto.randomUUID();

const inventoryAssetAccA = crypto.randomUUID();
const varianceAccA = crypto.randomUUID();
const periodOpenMar = crypto.randomUUID();
const periodClosedApr = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (id uuid PRIMARY KEY);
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
    CREATE TABLE IF NOT EXISTS account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      code text NOT NULL,
      name text NOT NULL,
      type text NOT NULL DEFAULT 'ASSET',
      subtype text NOT NULL DEFAULT 'INVENTORY',
      sort_order integer NOT NULL DEFAULT 0,
      is_active boolean NOT NULL DEFAULT true,
      is_postable boolean NOT NULL DEFAULT true
    );
    CREATE TABLE IF NOT EXISTS accounting_periods (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      name text NOT NULL,
      start_date timestamp NOT NULL,
      end_date timestamp NOT NULL,
      status text NOT NULL,
      closed_at timestamp,
      closed_by_user_id uuid,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid NOT NULL REFERENCES accounting_periods(id) ON DELETE restrict,
      entry_number text NOT NULL,
      date timestamp NOT NULL,
      description text NOT NULL,
      memo text,
      status text NOT NULL DEFAULT 'DRAFT',
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      source_type text NOT NULL DEFAULT 'MANUAL',
      source_id uuid,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id) ON DELETE cascade,
      account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE restrict,
      type text NOT NULL,
      amount numeric(14,4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14,4),
      functional_currency text,
      exchange_rate numeric(16,8),
      description text,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamp DEFAULT now() NOT NULL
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
      company_id uuid NOT NULL,
      warehouse_id uuid NOT NULL,
      code text NOT NULL,
      zone text,
      aisle text,
      shelf text,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS exchange_rates (
      company_id uuid,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      base_currency text NOT NULL,
      quote_currency text NOT NULL,
      rate numeric(16,8) NOT NULL,
      rate_date date NOT NULL,
      source text NOT NULL DEFAULT 'ECB',
      created_by_user_id uuid,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS inventory_cost_lots (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      warehouse_id uuid NOT NULL,
      product_id uuid NOT NULL,
      bin_id uuid,
      tracking_type text NOT NULL DEFAULT 'BATCH_LOT',
      lot_number text NOT NULL,
      serial_number text,
      received_at timestamp DEFAULT now() NOT NULL,
      expires_at date,
      initial_qty numeric(12,4) NOT NULL CHECK (initial_qty > 0),
      remaining_qty numeric(12,4) NOT NULL CHECK (remaining_qty >= 0 AND remaining_qty <= initial_qty),
      unit_cost_cents integer NOT NULL,
      currency text NOT NULL,
      functional_unit_cost numeric(14,4),
      source_reference text,
      status text NOT NULL DEFAULT 'OPEN',
      created_by_user_id uuid NOT NULL,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      CHECK (tracking_type <> 'SERIAL' OR (initial_qty = 1 AND serial_number IS NOT NULL AND length(btrim(serial_number)) > 0))
    );
    CREATE TABLE IF NOT EXISTS inventory_stocktake_sessions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE restrict,
      warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE restrict,
      session_number text NOT NULL,
      as_of_date date NOT NULL,
      currency text NOT NULL,
      status text NOT NULL DEFAULT 'DRAFT',
      inventory_asset_account_id uuid REFERENCES account_nodes(id) ON DELETE restrict,
      variance_account_id uuid REFERENCES account_nodes(id) ON DELETE restrict,
      variance_journal_entry_id uuid REFERENCES journal_entries(id) ON DELETE restrict,
      notes text,
      idempotency_key text,
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE restrict,
      posted_by_user_id uuid REFERENCES users(id) ON DELETE restrict,
      posted_at timestamp,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_stocktake_sessions_company_number
      ON inventory_stocktake_sessions (company_id, session_number);
    CREATE UNIQUE INDEX IF NOT EXISTS uq_stocktake_sessions_company_idempotency
      ON inventory_stocktake_sessions (company_id, idempotency_key)
      WHERE idempotency_key IS NOT NULL;
    CREATE TABLE IF NOT EXISTS inventory_stocktake_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      session_id uuid NOT NULL REFERENCES inventory_stocktake_sessions(id) ON DELETE cascade,
      product_id uuid NOT NULL REFERENCES catalog_products(id) ON DELETE restrict,
      bin_id uuid REFERENCES warehouse_bins(id) ON DELETE set null,
      lot_id uuid REFERENCES inventory_cost_lots(id) ON DELETE set null,
      system_qty numeric(12,4) NOT NULL,
      counted_qty numeric(12,4) NOT NULL,
      variance_qty numeric(12,4) NOT NULL,
      unit_cost_cents integer NOT NULL,
      variance_value_cents integer NOT NULL,
      reason text
    );
  `);

  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2), ($3)`, [
    accountantA,
    viewerA,
    accountantB,
  ]);
  await pg.query(
    `INSERT INTO companies (id, name, currency, country, is_active) VALUES
      ($1, 'Alpha Stocktake Co', 'EUR', 'SK', true),
      ($2, 'Beta Foreign Co', 'EUR', 'DE', true)`,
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
    `INSERT INTO account_nodes (id, company_id, code, name, type, subtype, is_active, is_postable) VALUES
      ($1, $3, '132', 'Merchandise Inventory', 'ASSET', 'INVENTORY', true, true),
      ($2, $3, '549', 'Inventory Shrinkage & Variance', 'EXPENSE', 'OPEX', true, true)`,
    [inventoryAssetAccA, varianceAccA, companyA],
  );
  await pg.query(
    `INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ($1, $3, 'March 2026', '2026-03-01T00:00:00.000Z', '2026-03-31T23:59:59.000Z', $4),
      ($2, $3, 'April 2026', '2026-04-01T00:00:00.000Z', '2026-04-30T23:59:59.000Z', $5)`,
    [
      periodOpenMar,
      periodClosedApr,
      companyA,
      PeriodStatus.OPEN,
      PeriodStatus.CLOSED,
    ],
  );
  await pg.query(
    `INSERT INTO warehouses (id, company_id, name, code, negative_stock_policy, is_active) VALUES
      ($1, $2, 'Main Stocktake Warehouse', 'WH-STK', 'BLOCK', true)`,
    [warehouseA, companyA],
  );
  await pg.query(
    `INSERT INTO catalog_products (id, company_id, owner_user_id, name, sku, currency) VALUES
      ($1, $5, $7, 'Ceramic Mug', 'MUG-01', 'EUR'),
      ($2, $5, $7, 'Glass Carafe', 'CAR-02', 'EUR'),
      ($3, $5, $7, 'Serialized Barcode Scanner', 'SCN-01', 'EUR'),
      ($4, $6, $8, 'Foreign Owned Product', 'FOR-01', 'EUR')`,
    [
      productShort,
      productSurplus,
      productSerial,
      productForeign,
      companyA,
      companyB,
      accountantA,
      accountantB,
    ],
  );
  // Seed stock_levels: MUG=10 @ 10.00 EUR, CAR=4 @ 15.00 EUR, SCN=1 @ 50.00 EUR
  await pg.query(
    `INSERT INTO stock_levels (warehouse_id, product_id, quantity_on_hand, unit_cost) VALUES
      ($1, $2, 10, 10),
      ($1, $3, 4, 15),
      ($1, $4, 1, 50)`,
    [warehouseA, productShort, productSurplus, productSerial],
  );
  await pg.query(
    `INSERT INTO inventory_cost_lots
      (id, company_id, warehouse_id, product_id, tracking_type, lot_number, serial_number, initial_qty, remaining_qty, unit_cost_cents, currency, status, created_by_user_id)
      VALUES
      ($1, $4, $5, $6, 'BATCH_LOT', 'LOT-MUG-1', NULL, 10, 10, 1000, 'EUR', 'OPEN', $9),
      ($2, $4, $5, $7, 'BATCH_LOT', 'LOT-CAR-USD', NULL, 4, 4, 2000, 'USD', 'OPEN', $9),
      ($3, $4, $5, $8, 'SERIAL', 'LOT-SCN-1', 'SN-STK-001', 1, 1, 5000, 'EUR', 'OPEN', $9)`,
    [
      lotShortId,
      lotUsdId,
      lotSerialId,
      companyA,
      warehouseA,
      productShort,
      productSurplus,
      productSerial,
      accountantA,
    ],
  );

  ({ InventoryStocktakeCreateRepository } = await import(
    "./create/repository"
  ));
  ({ InventoryStocktakeListRepository } = await import("./list/repository"));
  ({ InventoryStocktakePostRepository } = await import(
    "./[sessionId]/post/repository"
  ));
});

afterAll(async () => {
  await pg.close();
});

describe("Inventory Stocktaking & GL Variance Posting", () => {
  let shortageSessionId = "";
  let shortageJournalId = "";

  it("creates a stocktake session with shortage + surplus lines and posts atomic stock adjustments + balanced GL shortage entry", async () => {
    const created = await InventoryStocktakeCreateRepository.createSession(
      {
        companyId: companyA,
        warehouseId: warehouseA,
        asOfDate: "2026-03-31",
        inventoryAssetAccountId: inventoryAssetAccA,
        varianceAccountId: varianceAccA,
        notes: "Q1 physical count",
        lines: [
          {
            productId: productShort,
            lotId: lotShortId,
            countedQty: 8, // -2 @ 1000 cents = -2000 cents shortage
            reason: "2 broken mugs",
          },
          {
            productId: productSurplus,
            countedQty: 5, // +1 @ 1500 cents = +1500 cents surplus
            reason: "Found extra carafe",
          },
        ],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    shortageSessionId = created.data.id;
    expect(created.data.sessionNumber).toBe("STK-2026-0001");
    expect(created.data.netVarianceValueCents).toBe(-500);
    expect(created.data.linesOut).toHaveLength(2);

    const posted = await InventoryStocktakePostRepository.postSession(
      shortageSessionId,
      { idempotencyKey: "post-stk-0001" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(posted.success).toBe(true);
    if (!posted.success) {
      return;
    }
    expect(posted.data.status).toBe("POSTED");
    expect(posted.data.idempotentReplay).toBe(false);
    expect(posted.data.adjustedLineCount).toBe(2);
    expect(posted.data.totalVarianceValueCents).toBe(-500);
    expect(posted.data.varianceJournalEntryId).toBeTruthy();
    shortageJournalId = posted.data.varianceJournalEntryId ?? "";

    // Verify stock_levels updated: MUG 10->8, CAR 4->5
    const [mugLevel] = await testDb
      .select()
      .from(stockLevels)
      .where(
        and(
          eq(stockLevels.warehouseId, warehouseA),
          eq(stockLevels.productId, productShort),
        ),
      );
    expect(mugLevel?.quantityOnHand).toBe(8);

    const [carLevel] = await testDb
      .select()
      .from(stockLevels)
      .where(
        and(
          eq(stockLevels.warehouseId, warehouseA),
          eq(stockLevels.productId, productSurplus),
        ),
      );
    expect(carLevel?.quantityOnHand).toBe(5);

    // Verify linked lot updated: 10->8
    const [lotRow] = await testDb
      .select()
      .from(inventoryCostLots)
      .where(eq(inventoryCostLots.id, lotShortId));
    expect(lotRow?.remainingQty).toBe(8);

    // Verify ADJUSTMENT stock_movements
    const moves = await testDb
      .select()
      .from(stockMovements)
      .where(eq(stockMovements.sourceId, shortageSessionId));
    expect(moves).toHaveLength(2);
    expect(moves.every((m) => m.type === "ADJUSTMENT")).toBe(true);

    // Verify balanced GL journal entry: Shortage -> Dr Variance (549) 5.00 / Cr Inventory Asset (132) 5.00
    const [entry] = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, shortageJournalId));
    expect(entry?.status).toBe(JournalEntryStatus.POSTED);
    expect(entry?.periodId).toBe(periodOpenMar);

    const legs = await testDb
      .select()
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, shortageJournalId))
      .orderBy(asc(journalEntryLines.sortOrder));
    expect(legs).toHaveLength(2);
    expect(legs[0]?.accountId).toBe(varianceAccA);
    expect(legs[0]?.type).toBe(LineType.DEBIT);
    expect(Number(legs[0]?.amount)).toBe(5);
    expect(legs[1]?.accountId).toBe(inventoryAssetAccA);
    expect(legs[1]?.type).toBe(LineType.CREDIT);
    expect(Number(legs[1]?.amount)).toBe(5);
  });

  it("replays idempotently on duplicate idempotencyKey without double-adjusting stock or GL", async () => {
    const replay = await InventoryStocktakePostRepository.postSession(
      shortageSessionId,
      { idempotencyKey: "post-stk-0001" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(replay.success).toBe(true);
    if (replay.success) {
      expect(replay.data.idempotentReplay).toBe(true);
      expect(replay.data.varianceJournalEntryId).toBe(shortageJournalId);
    }

    // Re-posting with a different key is rejected with CONFLICT
    const conflict = await InventoryStocktakePostRepository.postSession(
      shortageSessionId,
      { idempotencyKey: "post-stk-0001-different" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(conflict.success).toBe(false);
    if (!conflict.success) {
      expect(conflict.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    const [mugLevel] = await testDb
      .select()
      .from(stockLevels)
      .where(
        and(
          eq(stockLevels.warehouseId, warehouseA),
          eq(stockLevels.productId, productShort),
        ),
      );
    expect(mugLevel?.quantityOnHand).toBe(8);
  });

  it("posts net surplus GL entry as Dr Inventory Asset / Cr Variance Account", async () => {
    const created = await InventoryStocktakeCreateRepository.createSession(
      {
        companyId: companyA,
        warehouseId: warehouseA,
        asOfDate: "2026-03-31",
        inventoryAssetAccountId: inventoryAssetAccA,
        varianceAccountId: varianceAccA,
        lines: [
          {
            productId: productSurplus,
            countedQty: 8, // +3 @ 1500 = +4500 cents surplus
            reason: "Unrecorded return shelf",
          },
        ],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    expect(created.data.sessionNumber).toBe("STK-2026-0002");

    const posted = await InventoryStocktakePostRepository.postSession(
      created.data.id,
      { idempotencyKey: "post-stk-0002" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(posted.success).toBe(true);
    if (!posted.success || !posted.data.varianceJournalEntryId) {
      return;
    }
    expect(posted.data.totalVarianceValueCents).toBe(4500);

    const legs = await testDb
      .select()
      .from(journalEntryLines)
      .where(
        eq(
          journalEntryLines.journalEntryId,
          posted.data.varianceJournalEntryId,
        ),
      )
      .orderBy(asc(journalEntryLines.sortOrder));
    expect(legs).toHaveLength(2);
    expect(legs[0]?.accountId).toBe(inventoryAssetAccA);
    expect(legs[0]?.type).toBe(LineType.DEBIT);
    expect(Number(legs[0]?.amount)).toBe(45);
    expect(legs[1]?.accountId).toBe(varianceAccA);
    expect(legs[1]?.type).toBe(LineType.CREDIT);
    expect(Number(legs[1]?.amount)).toBe(45);
  });

  it("rejects posting into a closed accounting period with 409 CONFLICT and zero stock/GL writes", async () => {
    const created = await InventoryStocktakeCreateRepository.createSession(
      {
        companyId: companyA,
        warehouseId: warehouseA,
        asOfDate: "2026-04-15", // Closed period
        inventoryAssetAccountId: inventoryAssetAccA,
        varianceAccountId: varianceAccA,
        lines: [
          {
            productId: productShort,
            countedQty: 6, // -2
          },
        ],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }

    const beforeEntries = (
      await testDb
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.companyId, companyA))
    ).length;

    const closedRes = await InventoryStocktakePostRepository.postSession(
      created.data.id,
      { idempotencyKey: "post-stk-closed" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(closedRes.success).toBe(false);
    if (!closedRes.success) {
      expect(closedRes.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    const afterEntries = (
      await testDb
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.companyId, companyA))
    ).length;
    expect(afterEntries).toBe(beforeEntries);

    const [mugLevel] = await testDb
      .select()
      .from(stockLevels)
      .where(
        and(
          eq(stockLevels.warehouseId, warehouseA),
          eq(stockLevels.productId, productShort),
        ),
      );
    expect(mugLevel?.quantityOnHand).toBe(8);

    const [sessionRow] = await testDb
      .select()
      .from(inventoryStocktakeSessions)
      .where(eq(inventoryStocktakeSessions.id, created.data.id));
    expect(sessionRow?.status).toBe("COUNTING");
  });

  it("enforces VIEWER read-only and foreign company 403 isolation", async () => {
    const viewerList = await InventoryStocktakeListRepository.listSessions(
      { companyId: companyA },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerList.success).toBe(true);
    if (viewerList.success) {
      expect(viewerList.data.canWrite).toBe(false);
      expect(viewerList.data.sessions.length).toBeGreaterThanOrEqual(2);
    }

    const viewerCreate = await InventoryStocktakeCreateRepository.createSession(
      {
        companyId: companyA,
        warehouseId: warehouseA,
        asOfDate: "2026-03-31",
      },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerCreate.success).toBe(false);
    if (!viewerCreate.success) {
      expect(viewerCreate.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const foreignList = await InventoryStocktakeListRepository.listSessions(
      { companyId: companyA },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignList.success).toBe(false);
    if (!foreignList.success) {
      expect(foreignList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const foreignPost = await InventoryStocktakePostRepository.postSession(
      shortageSessionId,
      {},
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignPost.success).toBe(false);
    if (!foreignPost.success) {
      expect(foreignPost.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
  });

  it("B2: rejects cross-currency lot mixing on create and translates foreign-currency GL functional amounts via exchange_rates", async () => {
    // (a) Counting a USD lot inside an EUR stocktake session must fail VALIDATION_ERROR
    const mixedCurrencyCreate =
      await InventoryStocktakeCreateRepository.createSession(
        {
          companyId: companyA,
          warehouseId: warehouseA,
          asOfDate: "2026-03-31",
          currency: "EUR",
          inventoryAssetAccountId: inventoryAssetAccA,
          varianceAccountId: varianceAccA,
          lines: [
            {
              productId: productSurplus,
              lotId: lotUsdId,
              countedQty: 3,
            },
          ],
        },
        accountantA,
        logger,
        defaultLocale,
      );
    expect(mixedCurrencyCreate.success).toBe(false);
    if (!mixedCurrencyCreate.success) {
      expect(mixedCurrencyCreate.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }

    // (b) Create a valid USD stocktake session referencing the USD lot (-1 @ 20.00 USD = -20.00 USD)
    const usdCreate = await InventoryStocktakeCreateRepository.createSession(
      {
        companyId: companyA,
        warehouseId: warehouseA,
        asOfDate: "2026-03-31",
        currency: "USD",
        inventoryAssetAccountId: inventoryAssetAccA,
        varianceAccountId: varianceAccA,
        lines: [
          {
            productId: productSurplus,
            lotId: lotUsdId,
            countedQty: 3, // 4 -> 3 (-1 @ 2000 USD cents = -2000 cents)
            reason: "USD lot shrinkage",
          },
        ],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(usdCreate.success).toBe(true);
    if (!usdCreate.success) {
      return;
    }

    // Without an FX rate in exchange_rates, posting must fail VALIDATION_ERROR with zero writes
    const noFxPost = await InventoryStocktakePostRepository.postSession(
      usdCreate.data.id,
      { idempotencyKey: "post-usd-no-fx" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(noFxPost.success).toBe(false);
    if (!noFxPost.success) {
      expect(noFxPost.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // Seed ECB rate: 1 EUR = 1.25 USD -> inverse 1 USD = 0.80 EUR
    await pg.query(
      `INSERT INTO exchange_rates (base_currency, quote_currency, rate, rate_date, source)
       VALUES ('EUR', 'USD', 1.25, '2026-03-31', 'ECB')`,
    );

    const fxPost = await InventoryStocktakePostRepository.postSession(
      usdCreate.data.id,
      { idempotencyKey: "post-usd-with-fx" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(fxPost.success).toBe(true);
    if (!fxPost.success || !fxPost.data.varianceJournalEntryId) {
      return;
    }

    const legs = await testDb
      .select()
      .from(journalEntryLines)
      .where(
        eq(
          journalEntryLines.journalEntryId,
          fxPost.data.varianceJournalEntryId,
        ),
      )
      .orderBy(asc(journalEntryLines.sortOrder));
    expect(legs).toHaveLength(2);
    // 20.00 USD * 0.80 = 16.00 EUR functional amount
    expect(legs[0]?.currency).toBe("USD");
    expect(Number(legs[0]?.amount)).toBe(20);
    expect(legs[0]?.functionalCurrency).toBe("EUR");
    expect(Number(legs[0]?.functionalAmount)).toBe(16);
    expect(Number(legs[0]?.exchangeRate)).toBe(0.8);
    expect(legs[1]?.currency).toBe("USD");
    expect(Number(legs[1]?.amount)).toBe(20);
    expect(legs[1]?.functionalCurrency).toBe("EUR");
    expect(Number(legs[1]?.functionalAmount)).toBe(16);
    expect(Number(legs[1]?.exchangeRate)).toBe(0.8);
  });

  it("B3: rejects SERIAL lot surplus/fractional counts, orders positive before negative lines, and atomically rolls back on mid-transaction failure", async () => {
    // (a) Create rejects SERIAL lot with countedQty = 2 or fractional 0.5
    const serialSurplusCreate =
      await InventoryStocktakeCreateRepository.createSession(
        {
          companyId: companyA,
          warehouseId: warehouseA,
          asOfDate: "2026-03-31",
          inventoryAssetAccountId: inventoryAssetAccA,
          varianceAccountId: varianceAccA,
          lines: [
            {
              productId: productSerial,
              lotId: lotSerialId,
              countedQty: 2,
            },
          ],
        },
        accountantA,
        logger,
        defaultLocale,
      );
    expect(serialSurplusCreate.success).toBe(false);
    if (!serialSurplusCreate.success) {
      expect(serialSurplusCreate.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }

    const serialFracCreate =
      await InventoryStocktakeCreateRepository.createSession(
        {
          companyId: companyA,
          warehouseId: warehouseA,
          asOfDate: "2026-03-31",
          inventoryAssetAccountId: inventoryAssetAccA,
          varianceAccountId: varianceAccA,
          lines: [
            {
              productId: productSerial,
              lotId: lotSerialId,
              countedQty: 0.5,
            },
          ],
        },
        accountantA,
        logger,
        defaultLocale,
      );
    expect(serialFracCreate.success).toBe(false);
    if (!serialFracCreate.success) {
      expect(serialFracCreate.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }

    // Even if a pre-existing DB row has a SERIAL surplus, postSession rejects with VALIDATION_ERROR (never 500 CHECK crash)
    const manualSerialSessionId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO inventory_stocktake_sessions
        (id, company_id, warehouse_id, session_number, as_of_date, currency, status, inventory_asset_account_id, variance_account_id, created_by_user_id)
       VALUES ($1, $2, $3, 'STK-2026-9901', '2026-03-31', 'EUR', 'COUNTING', $4, $5, $6)`,
      [
        manualSerialSessionId,
        companyA,
        warehouseA,
        inventoryAssetAccA,
        varianceAccA,
        accountantA,
      ],
    );
    await pg.query(
      `INSERT INTO inventory_stocktake_lines
        (session_id, product_id, lot_id, system_qty, counted_qty, variance_qty, unit_cost_cents, variance_value_cents)
       VALUES ($1, $2, $3, 1, 2, 1, 5000, 5000)`,
      [manualSerialSessionId, productSerial, lotSerialId],
    );

    const serialPostRes = await InventoryStocktakePostRepository.postSession(
      manualSerialSessionId,
      {},
      accountantA,
      logger,
      defaultLocale,
    );
    expect(serialPostRes.success).toBe(false);
    if (!serialPostRes.success) {
      expect(serialPostRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // (b) Intra-product negative + positive lines (-10 then +6 on MUG which currently has 8 -> net -4, final 4)
    // Without positive-before-negative ordering, -10 would trip BLOCK (8 - 10 < 0).
    const orderSessionId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO inventory_stocktake_sessions
        (id, company_id, warehouse_id, session_number, as_of_date, currency, status, inventory_asset_account_id, variance_account_id, created_by_user_id)
       VALUES ($1, $2, $3, 'STK-2026-9902', '2026-03-31', 'EUR', 'COUNTING', $4, $5, $6)`,
      [
        orderSessionId,
        companyA,
        warehouseA,
        inventoryAssetAccA,
        varianceAccA,
        accountantA,
      ],
    );
    await pg.query(
      `INSERT INTO inventory_stocktake_lines
        (session_id, product_id, system_qty, counted_qty, variance_qty, unit_cost_cents, variance_value_cents)
       VALUES
        ($1, $2, 10, 0, -10, 1000, -10000),
        ($1, $2, 0, 6, 6, 1000, 6000)`,
      [orderSessionId, productShort],
    );

    const orderPostRes = await InventoryStocktakePostRepository.postSession(
      orderSessionId,
      { idempotencyKey: "post-order-check" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(orderPostRes.success).toBe(true);

    const [mugAfterOrder] = await testDb
      .select()
      .from(stockLevels)
      .where(
        and(
          eq(stockLevels.warehouseId, warehouseA),
          eq(stockLevels.productId, productShort),
        ),
      );
    expect(mugAfterOrder?.quantityOnHand).toBe(4);

    // (c) Mid-transaction rollback: line 1 adjusts valid productShort (+2), line 2 targets foreign productForeign
    // whose applyStockMovement returns fail(CONFLICT). tx.rollback() MUST roll back line 1's stock write!
    const rollbackSessionId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO inventory_stocktake_sessions
        (id, company_id, warehouse_id, session_number, as_of_date, currency, status, inventory_asset_account_id, variance_account_id, created_by_user_id)
       VALUES ($1, $2, $3, 'STK-2026-9903', '2026-03-31', 'EUR', 'COUNTING', $4, $5, $6)`,
      [
        rollbackSessionId,
        companyA,
        warehouseA,
        inventoryAssetAccA,
        varianceAccA,
        accountantA,
      ],
    );
    await pg.query(
      `INSERT INTO inventory_stocktake_lines
        (session_id, product_id, system_qty, counted_qty, variance_qty, unit_cost_cents, variance_value_cents)
       VALUES
        ($1, $2, 4, 6, 2, 1000, 2000),
        ($1, $3, 0, 1, 1, 1000, 1000)`,
      [rollbackSessionId, productShort, productForeign],
    );

    const rollbackRes = await InventoryStocktakePostRepository.postSession(
      rollbackSessionId,
      { idempotencyKey: "post-rollback-check" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(rollbackRes.success).toBe(false);
    if (!rollbackRes.success) {
      expect(rollbackRes.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // MUG quantityOnHand must STILL be 4 (line 1's +2 MUST have rolled back!)
    const [mugAfterRollback] = await testDb
      .select()
      .from(stockLevels)
      .where(
        and(
          eq(stockLevels.warehouseId, warehouseA),
          eq(stockLevels.productId, productShort),
        ),
      );
    expect(mugAfterRollback?.quantityOnHand).toBe(4);

    const rollbackMovements = await testDb
      .select()
      .from(stockMovements)
      .where(eq(stockMovements.sourceId, rollbackSessionId));
    expect(rollbackMovements).toHaveLength(0);
  });

  it("M18: a surplus counted over negative stock books the cost catch-up of the units issued short", async () => {
    const shop = crypto.randomUUID();
    const product = crypto.randomUUID();
    const cogs = crypto.randomUUID();
    await pg.query(
      `INSERT INTO account_nodes (id, company_id, code, name, type, subtype) VALUES ($1, $2, '501', 'Cost of goods sold', 'EXPENSE', $3)`,
      [cogs, companyA, AccountSubtype.COGS],
    );
    await pg.query(
      `INSERT INTO warehouses (id, company_id, name, code, negative_stock_policy) VALUES ($1, $2, 'Shop', 'WH-NEG', 'WARN')`,
      [shop, companyA],
    );
    await pg.query(
      `INSERT INTO catalog_products (id, company_id, owner_user_id, name) VALUES ($1, $2, $3, 'Tea Pot')`,
      [product, companyA, accountantA],
    );
    // 5 sold that were not on the books, at the old average of 10.00.
    await pg.query(
      `INSERT INTO stock_levels (warehouse_id, product_id, quantity_on_hand, unit_cost) VALUES ($1, $2, -5, 10)`,
      [shop, product],
    );
    const created = await InventoryStocktakeCreateRepository.createSession(
      {
        companyId: companyA,
        warehouseId: shop,
        asOfDate: "2026-03-31",
        inventoryAssetAccountId: inventoryAssetAccA,
        varianceAccountId: varianceAccA,
        lines: [{ productId: product, countedQty: 3, unitCostCents: 2000 }],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const posted = await InventoryStocktakePostRepository.postSession(
      created.data.id,
      {},
      accountantA,
      logger,
      defaultLocale,
    );
    expect(posted.success).toBe(true);
    const catchUp = await testDb
      .select({
        accountId: journalEntryLines.accountId,
        type: journalEntryLines.type,
        amount: journalEntryLines.amount,
      })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntries.id, journalEntryLines.journalEntryId),
      )
      .where(
        and(
          eq(journalEntries.sourceId, created.data.id),
          eq(journalEntries.sourceType, JournalSourceType.STOCK_MOVEMENT),
        ),
      )
      .orderBy(asc(journalEntryLines.sortOrder));
    // The 5 units issued short really cost 20.00: 50.00 more to COGS.
    expect(
      catchUp.map((line) => ({ ...line, amount: Number(line.amount) })),
    ).toEqual([
      { accountId: cogs, type: LineType.DEBIT, amount: 50 },
      { accountId: inventoryAssetAccA, type: LineType.CREDIT, amount: 50 },
    ]);
  });

  it("books the difference to the standard accounts when none is chosen", async () => {
    const cogsAccount = crypto.randomUUID();
    await pg.query(
      `INSERT INTO account_nodes (id, company_id, code, name, type, subtype, is_active, is_postable)
        VALUES ($1, $2, '100', 'Cost of Goods Sold', 'EXPENSE', $3, true, true)`,
      [cogsAccount, companyA, AccountSubtype.COGS],
    );
    await pg.query(`UPDATE account_nodes SET subtype = $2 WHERE id = $1`, [
      inventoryAssetAccA,
      AccountSubtype.INVENTORY,
    ]);
    const created = await InventoryStocktakeCreateRepository.createSession(
      {
        companyId: companyA,
        warehouseId: warehouseA,
        asOfDate: "2026-03-31",
        lines: [{ productId: productSurplus, countedQty: 500 }],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    if (!created.success) {
      expect.unreachable(created.message);
    }
    const posted = await InventoryStocktakePostRepository.postSession(
      created.data.id,
      {},
      accountantA,
      logger,
      defaultLocale,
    );
    if (!posted.success || !posted.data.varianceJournalEntryId) {
      expect.unreachable("The stock count was not booked");
    }
    const legs = await testDb
      .select({ accountId: journalEntryLines.accountId })
      .from(journalEntryLines)
      .where(
        eq(
          journalEntryLines.journalEntryId,
          posted.data.varianceJournalEntryId,
        ),
      )
      .orderBy(asc(journalEntryLines.sortOrder));
    expect(legs.map((leg) => leg.accountId)).toEqual([
      inventoryAssetAccA,
      cogsAccount,
    ]);
  });
});
