import { applyTestMigrationStatements } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * SEPA direct debit (r128) on isolated PGlite with the real migration SQL:
 * creditor id check, mandates (one active per partner and scheme), the
 * collection candidates (FRST/RCUR, pre-notification, currency, partner via
 * user link), the pain.008 file and bank returns revoking a mandate.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { LEDGER_TEST_TABLES_SQL } from "@/inventory/stock/ledger-test-schema";
import { InvoiceStatus } from "@/payment/enum";

import {
  DirectDebitItemStatus,
  MandateAction,
  MandateScheme,
  MandateStatus,
  SequenceType,
  SkipReason,
} from "./enum";
import {
  addBusinessDays,
  directDebitProfile,
  isValidCreditorId,
} from "./shared/profile";
import { notAvailableReason } from "./shared/not-available";
import { buildSepaPain008Xml } from "./shared/sepa-pain008";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;

const company = crypto.randomUUID();
const owner = crypto.randomUUID();
const member = crypto.randomUUID();
const customerUser = crypto.randomUUID();
const partnerA = crypto.randomUUID();
const partnerB = crypto.randomUUID();
const invoiceA = crypto.randomUUID();
const invoiceB = crypto.randomUUID();
const invoiceLate = crypto.randomUUID();
const invoiceUsd = crypto.randomUUID();

const CREDITOR_ID = "DE98ZZZ09999999999";
const IBAN_A = "DE89370400440532013000";
const IBAN_B = "AT611904300234573201";

function day(offset: number): string {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

const collectionDate = addBusinessDays(day(0), 2);

describe("SEPA rules, pure", () => {
  it("checks the creditor identifier check digits", () => {
    expect(isValidCreditorId(CREDITOR_ID)).toBe(true);
    expect(isValidCreditorId("de98 zzz0 9999 9999 99")).toBe(true);
    expect(isValidCreditorId("DE99ZZZ09999999999")).toBe(false);
    expect(isValidCreditorId("DE98")).toBe(false);
  });

  it("offers SEPA only in SEPA countries", () => {
    expect(directDebitProfile("SK").available).toBe(true);
    expect(directDebitProfile("ch").available).toBe(true);
    expect(directDebitProfile("US").available).toBe(false);
    expect(directDebitProfile(null).available).toBe(false);
    expect(notAvailableReason(directDebitProfile("US"), "en-US")).toContain(
      "United States",
    );
    expect(notAvailableReason(directDebitProfile(null), "en-US")).toContain(
      "no country",
    );
  });

  it("builds one payment block per scheme and sequence", () => {
    const result = buildSepaPain008Xml({
      messageId: "DD-2026-0001",
      creationDateTime: new Date("2026-12-11T10:00:00.000Z"),
      collectionDate: "2026-12-15",
      creditorName: "Demo & Co",
      creditorIban: IBAN_A,
      creditorBic: null,
      creditorId: CREDITOR_ID,
      items: [
        {
          endToEndId: "E2E-1",
          amountCents: 12050,
          mandateId: "M-1",
          mandateSignedOn: "2026-01-02",
          debtorName: "Anna",
          debtorIban: IBAN_B,
          debtorBic: null,
          remittanceInfo: "Invoice 1",
          scheme: "CORE",
          sequenceType: "FRST",
        },
        {
          endToEndId: "E2E-2",
          amountCents: 1000,
          mandateId: "M-2",
          mandateSignedOn: "2025-01-02",
          debtorName: "Ben",
          debtorIban: IBAN_B,
          debtorBic: null,
          remittanceInfo: "Invoice 2",
          scheme: "CORE",
          sequenceType: "RCUR",
        },
      ],
    });
    expect(result.nbOfTxs).toBe(2);
    expect(result.ctrlSum).toBe("130.50");
    expect(result.xml).toContain(
      "urn:iso:std:iso:20022:tech:xsd:pain.008.001.02",
    );
    expect(result.xml.match(/<PmtInf>/g)).toHaveLength(2);
    expect(result.xml).toContain("<SeqTp>FRST</SeqTp>");
    expect(result.xml).toContain("<SeqTp>RCUR</SeqTp>");
    expect(result.xml).toContain("<Nm>Demo + Co</Nm>");
    expect(result.xml).toContain(`<Id>${CREDITOR_ID}</Id>`);
  });
});

async function runDirectDebitMigration(): Promise<void> {
  await applyTestMigrationStatements(
    pg,
    "20261211173519_landed_costs_direct_debit_cash_reserve_ratios",
    (statement) => /sepa_mandates|direct_debit_/.test(statement),
  );
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (id uuid PRIMARY KEY, name text NOT NULL, currency text, country text, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    CREATE TABLE company_payment_settings (
      company_id uuid PRIMARY KEY, bank_account_holder text, bank_iban text, bank_bic text,
      stripe_enabled boolean NOT NULL DEFAULT false, stripe_account_label text, stripe_clearing_account_id uuid,
      auto_book_stripe_payments boolean NOT NULL DEFAULT true, recurring_invoices_enabled boolean NOT NULL DEFAULT false,
      updated_by_user_id uuid, updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE payment_invoices (id uuid PRIMARY KEY, company_id uuid, user_id uuid, invoice_number text,
      invoice_sequence_number int, amount numeric(10,2), currency text, status text, due_date timestamp, metadata jsonb);
    ${CONTACT_PARTNERS_TEST_DDL}
    ${LEDGER_TEST_TABLES_SQL}
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  await runDirectDebitMigration();

  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2), ($3)`, [
    owner,
    member,
    customerUser,
  ]);
  await pg.query(
    `INSERT INTO companies (id, name, currency, country) VALUES ($1, 'Demo GmbH', 'EUR', 'DE')`,
    [company],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES ($1, $2, $3, true), ($1, $4, $5, true)`,
    [company, owner, CompanyMemberRole.OWNER, member, CompanyMemberRole.MEMBER],
  );
  await pg.query(
    `INSERT INTO company_payment_settings (company_id, bank_account_holder, bank_iban) VALUES ($1, 'Demo GmbH', $2)`,
    [company, IBAN_A],
  );
  await pg.query(
    `INSERT INTO contact_partners (id, company_id, name, user_id) VALUES ($1, $3, 'Anna Customer', NULL), ($2, $3, 'Ben Shop', $4)`,
    [partnerA, partnerB, company, customerUser],
  );
  await pg.query(
    `INSERT INTO payment_invoices (id, company_id, user_id, partner_id, invoice_number, amount, currency, status, invoice_date, due_date)
     VALUES ($1, $5, NULL, $6, 'INV-1', 120.50, 'EUR', $8, $9::date, $9::timestamp),
            ($2, $5, $7, NULL, 'INV-2', 10.00, 'EUR', $8, $9::date, $9::timestamp),
            ($3, $5, NULL, $6, 'INV-3', 30.00, 'EUR', $8, $10, NULL),
            ($4, $5, NULL, $6, 'INV-4', 40.00, 'USD', $8, $9::date, $9::timestamp)`,
    [
      invoiceA,
      invoiceB,
      invoiceLate,
      invoiceUsd,
      company,
      partnerA,
      customerUser,
      InvoiceStatus.OPEN,
      day(-30),
      day(-1),
    ],
  );
});

afterAll(() => pg.close());

describe("direct debit on the ledger tables", () => {
  it("refuses a creditor id with wrong check digits", async () => {
    const { DirectDebitSettingsRepository } =
      await import("./settings/repository");
    const bad = await DirectDebitSettingsRepository.save(
      { companyId: company, creditorId: "DE99ZZZ09999999999" },
      owner,
      logger,
      locale,
    );
    expect(bad.success).toBe(false);
    if (!bad.success) {
      expect(bad.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }
    const good = await DirectDebitSettingsRepository.save(
      { companyId: company, creditorId: "de98 zzz0 9999 9999 99" },
      owner,
      logger,
      locale,
    );
    expect(good.success).toBe(true);
  });

  it("stores mandates; one active per partner and scheme; members cannot", async () => {
    const { DirectDebitMandateRepository } =
      await import("./mandate/repository");
    const forbidden = await DirectDebitMandateRepository.save(
      {
        companyId: company,
        action: MandateAction.SAVE,
        partnerId: partnerA,
        scheme: MandateScheme.CORE,
        signedOn: day(-60),
        iban: IBAN_B,
      },
      member,
      logger,
      locale,
    );
    expect(forbidden.success).toBe(false);

    for (const [partnerId, reference, iban] of [
      [partnerA, "M-ANNA", "AT61 1904 3002 3457 3201"],
      [partnerB, "M-BEN", IBAN_A],
    ] as const) {
      const saved = await DirectDebitMandateRepository.save(
        {
          companyId: company,
          action: MandateAction.SAVE,
          partnerId,
          scheme: MandateScheme.CORE,
          reference,
          signedOn: day(-60),
          iban,
        },
        owner,
        logger,
        locale,
      );
      expect(saved.success).toBe(true);
      if (saved.success) {
        expect(saved.data.mandate.status).toBe(MandateStatus.ACTIVE);
      }
    }

    const duplicate = await DirectDebitMandateRepository.save(
      {
        companyId: company,
        action: MandateAction.SAVE,
        partnerId: partnerA,
        scheme: MandateScheme.CORE,
        reference: "M-ANNA-2",
        signedOn: day(-10),
        iban: IBAN_A,
      },
      owner,
      logger,
      locale,
    );
    expect(duplicate.success).toBe(false);
    if (!duplicate.success) {
      expect(duplicate.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // The database itself holds the line too (partial unique index).
    let blocked = false;
    try {
      await pg.query(
        `INSERT INTO sepa_mandates (company_id, partner_id, reference, scheme, signed_on, debtor_name, iban, status)
         VALUES ($1, $2, 'M-RAW', $3, $4, 'Anna', $5, $6)`,
        [
          company,
          partnerA,
          MandateScheme.CORE,
          day(-5),
          IBAN_B,
          MandateStatus.ACTIVE,
        ],
      );
    } catch {
      blocked = true;
    }
    expect(blocked).toBe(true);
  });

  it("previews candidates with skip reasons and FRST for new mandates", async () => {
    const { DirectDebitCollectionRepository } =
      await import("./collection/repository");
    const preview = await DirectDebitCollectionRepository.create(
      { companyId: company, collectionDate, preview: true },
      owner,
      logger,
      locale,
    );
    expect(preview.success).toBe(true);
    if (!preview.success) {
      return;
    }
    expect(preview.data.collectionId).toBeNull();
    const included = new Map(
      preview.data.included.map((row) => [row.invoiceNumber, row]),
    );
    expect([...included.keys()].toSorted()).toEqual(["INV-1", "INV-2"]);
    expect(included.get("INV-1")?.sequenceType).toBe(SequenceType.FRST);
    expect(included.get("INV-2")?.mandateReference).toBe("M-BEN");
    const skipped = new Map(
      preview.data.skipped.map((row) => [row.invoiceNumber, row.skipReason]),
    );
    expect(skipped.get("INV-3")).toBe(SkipReason.PRE_NOTIFICATION);
    expect(skipped.get("INV-4")).toBe(SkipReason.NOT_EUR);
    expect(preview.data.total).toBe("130.50");
  });

  it("refuses a collection date before the lead time", async () => {
    const { DirectDebitCollectionRepository } =
      await import("./collection/repository");
    const result = await DirectDebitCollectionRepository.create(
      { companyId: company, collectionDate: day(0), preview: true },
      owner,
      logger,
      locale,
    );
    expect(result.success).toBe(false);
  });

  it("writes the pain.008 file once and then collects RCUR", async () => {
    const { DirectDebitCollectionRepository } =
      await import("./collection/repository");
    const created = await DirectDebitCollectionRepository.create(
      { companyId: company, collectionDate, preview: false },
      owner,
      logger,
      locale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    expect(created.data.collectionId).not.toBeNull();
    expect(created.data.collectionNumber).toMatch(/^DD-\d{4}-0001$/);
    expect(created.data.itemCount).toBe(2);
    expect(created.data.content).toContain("<SeqTp>FRST</SeqTp>");
    expect(created.data.content).toContain(`<Id>${CREDITOR_ID}</Id>`);
    expect(created.data.content).toContain("<CtrlSum>130.50</CtrlSum>");

    const again = await DirectDebitCollectionRepository.create(
      { companyId: company, collectionDate, preview: true },
      owner,
      logger,
      locale,
    );
    expect(again.success).toBe(true);
    if (again.success) {
      expect(again.data.included).toHaveLength(0);
      const reasons = again.data.skipped.map((row) => row.skipReason);
      expect(reasons).toContain(SkipReason.ALREADY_SUBMITTED);
    }

    // The stored file can be opened again without collecting twice.
    const { CollectionRecordRepository } =
      await import("./collection/[collectionId]/repository");
    const collectionId = created.data.collectionId ?? "";
    const record = await CollectionRecordRepository.get(
      collectionId,
      owner,
      logger,
      locale,
    );
    expect(record.success).toBe(true);
    if (record.success) {
      expect(record.data.content).toBe(created.data.content);
      expect(record.data.collectionNumber).toBe(
        created.data.collectionNumber ?? "",
      );
      expect(
        record.data.items.map((row) => row.invoiceNumber).toSorted(),
      ).toEqual(["INV-1", "INV-2"]);
    }
    // A plain member sees the collection but never the file with the accounts.
    const readOnly = await CollectionRecordRepository.get(
      collectionId,
      member,
      logger,
      locale,
    );
    expect(readOnly.success && readOnly.data.content).toBeNull();
    const stranger = await CollectionRecordRepository.get(
      collectionId,
      customerUser,
      logger,
      locale,
    );
    expect(stranger.success).toBe(false);

    // A new invoice for Anna now goes out as RCUR.
    await pg.query(
      `INSERT INTO payment_invoices (id, company_id, partner_id, invoice_number, amount, currency, status, invoice_date)
       VALUES ($1, $2, $3, 'INV-5', 15.00, 'EUR', $4, $5)`,
      [crypto.randomUUID(), company, partnerA, InvoiceStatus.OPEN, day(-20)],
    );
    const next = await DirectDebitCollectionRepository.create(
      { companyId: company, collectionDate, preview: true },
      owner,
      logger,
      locale,
    );
    expect(next.success).toBe(true);
    if (next.success) {
      expect(
        next.data.included.find((row) => row.invoiceNumber === "INV-5")
          ?.sequenceType,
      ).toBe(SequenceType.RCUR);
    }
  });

  it("marks a return and revokes the mandate on MD01", async () => {
    const { DirectDebitReturnRepository } = await import("./return/repository");
    const item = await pg.query<{ id: string }>(
      `SELECT i.id FROM direct_debit_collection_items i
       JOIN sepa_mandates m ON m.id = i.mandate_id WHERE m.reference = 'M-BEN'`,
    );
    const itemId = item.rows[0]?.id ?? "";
    const elsewhere = await DirectDebitReturnRepository.markReturned(
      {
        companyId: company,
        collectionId: crypto.randomUUID(),
        itemId,
        reasonCode: "MD01",
      },
      owner,
      logger,
      locale,
    );
    expect(elsewhere.success).toBe(false);
    const result = await DirectDebitReturnRepository.markReturned(
      { companyId: company, itemId, reasonCode: "MD01" },
      owner,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe(DirectDebitItemStatus.RETURNED);
      expect(result.data.mandateRevoked).toBe(true);
      expect(result.data.invoicePaid).toBe(false);
    }
    const mandate = await pg.query<{ status: string }>(
      `SELECT status FROM sepa_mandates WHERE reference = 'M-BEN'`,
    );
    expect(mandate.rows[0]?.status).toBe(MandateStatus.REVOKED);
  });

  it("lists the files with returns and what is still missing", async () => {
    const { DirectDebitRepository } = await import("./repository");
    const load = (
      userId: string,
      withReturns?: boolean,
    ): ReturnType<typeof DirectDebitRepository.overview> =>
      DirectDebitRepository.overview(
        { companyId: company, withReturns },
        userId,
        logger,
        locale,
      );
    const [all, returns, reader] = await Promise.all([
      load(owner),
      load(owner, true),
      load(member),
    ]);
    expect(all.success && returns.success && reader.success).toBe(true);
    if (!all.success || !returns.success || !reader.success) {
      return;
    }
    expect(all.data.collections).toHaveLength(1);
    expect(all.data.collections[0]?.returnedCount).toBe(1);
    expect(all.data.withReturnsCount).toBe(1);
    expect(returns.data.collections).toEqual(all.data.collections);
    expect(all.data.activeMandates).toBe(1);
    expect(all.data.canSetup).toBe(true);
    expect(reader.data.canSetup).toBe(false);
    expect(reader.data.canManage).toBe(false);
  });

  it("filters mandates, clears a note and replaces a lapsed mandate", async () => {
    const { DirectDebitMandateRepository } =
      await import("./mandate/repository");
    const { MandateListRepository } = await import("./mandate/list/repository");
    const { MandateRecordRepository } =
      await import("./mandate/[mandateId]/repository");
    const anna = await pg.query<{ id: string }>(
      `SELECT id FROM sepa_mandates WHERE reference = 'M-ANNA'`,
    );
    const mandateId = anna.rows[0]?.id ?? "";
    const note = async (text: string): Promise<string | null | undefined> => {
      const saved = await DirectDebitMandateRepository.save(
        {
          companyId: company,
          action: MandateAction.SAVE,
          mandateId,
          scheme: MandateScheme.CORE,
          note: text,
        },
        owner,
        logger,
        locale,
      );
      return saved.success ? saved.data.mandate.note : undefined;
    };
    expect(await note("Signed at the counter")).toBe("Signed at the counter");
    expect(await note("")).toBeNull();

    // Four years without a collection: lapsed, so a new signature may follow.
    await pg.query(
      `UPDATE sepa_mandates SET signed_on = $1, last_collection_on = NULL WHERE id = $2`,
      [day(-4 * 366), mandateId],
    );
    const lapsed = await MandateListRepository.list(
      { companyId: company, status: MandateStatus.EXPIRED },
      owner,
      logger,
      locale,
    );
    expect(lapsed.success).toBe(true);
    if (lapsed.success) {
      expect(lapsed.data.mandates.map((row) => row.id)).toEqual([mandateId]);
      expect(lapsed.data.expiredCount).toBe(1);
      expect(lapsed.data.revokedCount).toBe(1);
      expect(lapsed.data.activeCount).toBe(0);
    }
    const renewed = await DirectDebitMandateRepository.save(
      {
        companyId: company,
        action: MandateAction.SAVE,
        partnerId: partnerA,
        scheme: MandateScheme.CORE,
        reference: "M-ANNA-NEW",
        signedOn: day(0),
        iban: IBAN_B,
      },
      owner,
      logger,
      locale,
    );
    expect(renewed.success && renewed.data.mandate.status).toBe(
      MandateStatus.ACTIVE,
    );
    const old = await MandateRecordRepository.get(
      mandateId,
      owner,
      logger,
      locale,
    );
    expect(old.success).toBe(true);
    if (old.success) {
      expect(old.data.mandate.status).toBe(MandateStatus.EXPIRED);
      expect(old.data.items.map((row) => row.invoiceNumber)).toEqual(["INV-1"]);
    }
  });
});
