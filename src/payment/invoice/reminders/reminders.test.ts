import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Unit + Isolated PGlite DB Integration Tests for Automated Invoice Dunning
 * (Payment Reminder Policies, Staged Cron Runner, Holds, Exclusions & Isolation).
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { emails } from "@/messenger/messages/db";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { InvoiceStatus } from "@/payment/enum";

import {
  paymentInvoiceReminderDeliveries,
  paymentInvoiceReminderHolds,
  paymentInvoiceReminderPolicies,
} from "./db";
import type {
  ReminderEmailTransport,
  ReminderEmailTransportParams,
} from "./shared/engine";

const pg = new PGlite();
import { scopedTranslation } from "./i18n";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { paymentInvoices } from "@/payment/db";

const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let buildDeliveryKey: (typeof import("./shared/engine"))["buildDeliveryKey"];
let buildVariableSymbol: (typeof import("./shared/engine"))["buildVariableSymbol"];
let diffDaysUtc: (typeof import("./shared/engine"))["diffDaysUtc"];
let resolveEffectivePolicy: (typeof import("./shared/engine"))["resolveEffectivePolicy"];
let selectEligibleStage: (typeof import("./shared/engine"))["selectEligibleStage"];
let InvoiceReminderPolicyRepository: (typeof import("./policy/repository"))["InvoiceReminderPolicyRepository"];
let InvoiceRemindersRunRepository: (typeof import("./run/repository"))["InvoiceRemindersRunRepository"];
let reminderCronTasks: (typeof import("./run/task"))["tasks"];
let InvoiceSendReminderRepository: (typeof import("../[invoiceId]/send-reminder/repository"))["InvoiceSendReminderRepository"];

const logger = createEndpointLogger(false, defaultLocale);

const companyA = crypto.randomUUID();
const companyB = crypto.randomUUID();
const disabledCompany = crypto.randomUUID();
const accountantA = crypto.randomUUID();
const viewerA = crypto.randomUUID();
const accountantB = crypto.randomUUID();
const arAccountA = crypto.randomUUID();

const invoiceProgression = crypto.randomUUID();
const invoiceRetry = crypto.randomUUID();
const invoiceConcurrent = crypto.randomUUID();
const invoiceSettled = crypto.randomUUID();
const invoiceDisputed = crypto.randomUUID();
const invoiceExcludedCustomer = crypto.randomUUID();
const invoiceForeignB = crypto.randomUUID();
const invoiceDisabledCo = crypto.randomUUID();

interface RecordedEmail {
  toEmail: string;
  toName: string;
  subject: string;
  text: string;
  senderName: string;
}

function createRecordingTransport(
  sink: RecordedEmail[],
  options?: { failNext?: number },
): ReminderEmailTransport {
  let remainingFailures = options?.failNext ?? 0;
  return async (params: ReminderEmailTransportParams) => {
    if (remainingFailures > 0) {
      remainingFailures -= 1;
      return fail({
        message: scopedTranslation
          .scopedT(defaultLocale)
          .t("errors.server.description"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    sink.push({
      toEmail: params.toEmail,
      toName: params.toName,
      subject: params.subject,
      text: params.text,
      senderName: params.senderName,
    });
    return success({ messageId: `msg-${sink.length}` });
  };
}

beforeAll(async () => {
  ({
    buildDeliveryKey,
    buildVariableSymbol,
    diffDaysUtc,
    resolveEffectivePolicy,
    selectEligibleStage,
  } = await import("./shared/engine"));
  ({ InvoiceReminderPolicyRepository } = await import("./policy/repository"));
  ({ InvoiceRemindersRunRepository } = await import("./run/repository"));
  ({ tasks: reminderCronTasks } = await import("./run/task"));
  ({ InvoiceSendReminderRepository } =
    await import("../[invoiceId]/send-reminder/repository"));

  await pg.exec(`
    CREATE TABLE users (
      id uuid PRIMARY KEY,
      email text NOT NULL DEFAULT 'user@example.invalid',
      public_name text
    );
    CREATE TABLE contact_partners (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text
    );
    CREATE TABLE companies (
      id uuid PRIMARY KEY,
      name text NOT NULL,
      currency text DEFAULT 'EUR',
      country text DEFAULT 'DE',
      email text,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      joined_at timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE company_payment_settings (
      company_id uuid PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
      bank_account_holder text,
      bank_iban text,
      bank_bic text,
      stripe_enabled boolean NOT NULL DEFAULT false,
      stripe_account_label text,
      stripe_clearing_account_id uuid,
      auto_book_stripe_payments boolean NOT NULL DEFAULT true,
      recurring_invoices_enabled boolean NOT NULL DEFAULT false,
      updated_by_user_id uuid,
      updated_at timestamp NOT NULL DEFAULT now()
    );
    ${looseTable(paymentInvoices)}
    ${looseTable(emails)}
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      subtype text
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      source_id uuid,
      source_type text NOT NULL,
      status text NOT NULL,
      date timestamp NOT NULL DEFAULT now(),
      reversal_of_id uuid,
      reversed_by_id uuid
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL,
      account_id uuid NOT NULL,
      type text NOT NULL,
      currency text NOT NULL,
      amount numeric(14, 4) NOT NULL
    );
  `);

  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);

  // Apply existing reminder-drafts migration so send-reminder integration also works
  await applyTestMigrations(pg, "20261125203808_moaning_quentin_quire");

  // Additive DDL for the 3 new Phase 7 reminder tables (constraints + partial unique indexes)
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS payment_invoice_reminder_policies (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      customer_email text,
      enabled boolean NOT NULL DEFAULT false,
      excluded boolean NOT NULL DEFAULT false,
      pre_due_days integer,
      stage_1_days integer NOT NULL DEFAULT 7,
      stage_2_days integer NOT NULL DEFAULT 14,
      stage_3_days integer NOT NULL DEFAULT 30,
      custom_stage_1_text text,
      custom_stage_2_text text,
      custom_stage_3_text text,
      updated_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_invoice_reminder_policy_company_default
      ON payment_invoice_reminder_policies (company_id)
      WHERE customer_email IS NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS uq_invoice_reminder_policy_company_customer
      ON payment_invoice_reminder_policies (company_id, customer_email)
      WHERE customer_email IS NOT NULL;
    CREATE INDEX IF NOT EXISTS idx_invoice_reminder_policy_company
      ON payment_invoice_reminder_policies (company_id);

    CREATE TABLE IF NOT EXISTS payment_invoice_reminder_deliveries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      invoice_id uuid NOT NULL REFERENCES payment_invoices(id) ON DELETE CASCADE,
      stage text NOT NULL CHECK (stage IN ('pre_due', 'stage_1', 'stage_2', 'stage_3')),
      delivery_key text NOT NULL UNIQUE,
      status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'stopped')),
      stop_reason text CHECK (stop_reason IN ('paid', 'disputed', 'excluded', 'cancelled', 'no_recipient')),
      recipient_email text,
      open_amount numeric(12, 2) NOT NULL,
      currency text NOT NULL,
      payment_reference text,
      payment_url text,
      attempt_count integer NOT NULL DEFAULT 0,
      last_error text,
      scheduled_for_date date NOT NULL,
      sent_at timestamp,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS idx_invoice_reminder_deliveries_company
      ON payment_invoice_reminder_deliveries (company_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_invoice_reminder_deliveries_invoice
      ON payment_invoice_reminder_deliveries (invoice_id, created_at);

    CREATE TABLE IF NOT EXISTS payment_invoice_reminder_holds (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      invoice_id uuid NOT NULL UNIQUE REFERENCES payment_invoices(id) ON DELETE CASCADE,
      reason text NOT NULL CHECK (reason IN ('disputed', 'excluded', 'arrangement')),
      note text,
      created_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      released_at timestamp
    );
    CREATE INDEX IF NOT EXISTS idx_invoice_reminder_holds_company
      ON payment_invoice_reminder_holds (company_id);
  `);

  // Seed synthetic companies, users, memberships, and bank settings
  await pg.exec(`
    INSERT INTO users (id, email, public_name) VALUES
      ('${accountantA}', 'accountant-a@example.invalid', 'Accountant A'),
      ('${viewerA}', 'viewer-a@example.invalid', 'Viewer A'),
      ('${accountantB}', 'accountant-b@example.invalid', 'Accountant B');

    INSERT INTO companies (id, name, currency, country, email, is_active) VALUES
      ('${companyA}', 'Linden Synthetic GmbH', 'EUR', 'DE', 'billing@example.invalid', true),
      ('${companyB}', 'Cedar Foreign Ltd', 'EUR', 'DE', 'cedar@example.invalid', true),
      ('${disabledCompany}', 'Opted Out Co', 'EUR', 'DE', 'optout@example.invalid', true);

    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyA}', '${accountantA}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${companyA}', '${viewerA}', '${CompanyMemberRole.VIEWER}', true),
      ('${companyB}', '${accountantB}', '${CompanyMemberRole.ACCOUNTANT}', true);

    INSERT INTO company_payment_settings (company_id, bank_account_holder, bank_iban, bank_bic) VALUES
      ('${companyA}', 'Linden Synthetic GmbH', 'DE89370400440532013000', 'COBADEFFXXX');

    INSERT INTO account_nodes (id, company_id, subtype) VALUES
      ('${arAccountA}', '${companyA}', '${AccountSubtype.ACCOUNTS_RECEIVABLE}');
  `);
}, 30_000);

afterAll(async () => {
  await pg.close();
});

describe("pure reminder schedule & policy math", () => {
  it("computes UTC day differences and selects highest eligible stage", () => {
    expect(diffDaysUtc("2026-06-07", "2026-06-10")).toBe(-3);
    expect(diffDaysUtc("2026-06-10", "2026-06-10")).toBe(0);
    expect(diffDaysUtc("2026-06-17", "2026-06-10")).toBe(7);

    const policy = {
      preDueDays: 3,
      stage1Days: 7,
      stage2Days: 14,
      stage3Days: 30,
    };

    expect(selectEligibleStage(-4, policy)).toBeNull();
    expect(selectEligibleStage(-3, policy)).toBe("pre_due");
    expect(selectEligibleStage(-1, policy)).toBe("pre_due");
    expect(selectEligibleStage(0, policy)).toBeNull();
    expect(selectEligibleStage(6, policy)).toBeNull();
    expect(selectEligibleStage(7, policy)).toBe("stage_1");
    expect(selectEligibleStage(13, policy)).toBe("stage_1");
    expect(selectEligibleStage(14, policy)).toBe("stage_2");
    expect(selectEligibleStage(30, policy)).toBe("stage_3");
    expect(selectEligibleStage(90, policy)).toBe("stage_3");

    expect(selectEligibleStage(-2, { ...policy, preDueDays: null })).toBeNull();
  });

  it("merges customer overrides and builds deterministic keys & variable symbols", () => {
    const companyDefaults = {
      enabled: true,
      excluded: false,
      preDueDays: 3,
      stage1Days: 7,
      stage2Days: 14,
      stage3Days: 30,
      customStage1Text: "Default stage 1",
      customStage2Text: null,
      customStage3Text: null,
    };
    const merged = resolveEffectivePolicy(companyDefaults, {
      enabled: true,
      excluded: true,
      preDueDays: null,
      stage1Days: 10,
      stage2Days: 20,
      stage3Days: 40,
      customStage1Text: "Custom customer note",
      customStage2Text: null,
      customStage3Text: null,
    });
    expect(merged.excluded).toBe(true);
    expect(merged.stage1Days).toBe(10);
    expect(merged.preDueDays).toBe(3);
    expect(merged.customStage1Text).toBe("Custom customer note");

    expect(buildDeliveryKey("c1", "i1", "stage_2")).toBe("c1:i1:stage_2");
    expect(buildVariableSymbol("INV-2026-0042")).toBe("20260042");
  });

  it("registers the daily cron task at 07:17 UTC with dryRun=false", () => {
    expect(reminderCronTasks).toHaveLength(1);
    const task = reminderCronTasks[0];
    expect(task?.type).toBe("cron");
    if (task?.type === "cron") {
      expect(task.id).toBe("invoice-reminders-runner");
      expect(task.schedule).toBe("17 7 * * *");
      expect(task.enabled).toBe(true);
    }
  });
});

describe("dunning policy, staged runner, retries, concurrency, stops & isolation", () => {
  it("enforces role permissions, validation, and company isolation on policy and run", async () => {
    // Foreign user cannot read companyA policy
    const foreignRead = await InvoiceReminderPolicyRepository.getPolicy(
      accountantB,
      { companyId: companyA },
      logger,
      defaultLocale,
    );
    expect(foreignRead.success).toBe(false);
    if (!foreignRead.success) {
      expect(foreignRead.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Viewer can read policy (canManage = false) but gets 403 on write & run
    const viewerRead = await InvoiceReminderPolicyRepository.getPolicy(
      viewerA,
      { companyId: companyA },
      logger,
      defaultLocale,
    );
    expect(viewerRead.success).toBe(true);
    if (viewerRead.success) {
      expect(viewerRead.data.canManage).toBe(false);
      expect(viewerRead.data.policy.enabled).toBe(false);
    }

    const viewerWrite = await InvoiceReminderPolicyRepository.updatePolicy(
      viewerA,
      {
        companyId: companyA,
        action: "save_policy",
        enabled: true,
        excluded: false,
        preDueDays: 3,
        stage1Days: 7,
        stage2Days: 14,
        stage3Days: 30,
        holdReason: "disputed",
      },
      logger,
      defaultLocale,
    );
    expect(viewerWrite.success).toBe(false);
    if (!viewerWrite.success) {
      expect(viewerWrite.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const viewerRun = await InvoiceRemindersRunRepository.runDue({
      userId: viewerA,
      userRoles: [UserRole.CUSTOMER],
      platform: Platform.NEXT_API,
      data: { companyId: companyA, dryRun: true },
      logger,
      locale: defaultLocale,
    });
    expect(viewerRun.success).toBe(false);
    if (!viewerRun.success) {
      expect(viewerRun.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Ordinary customer cannot run globally without companyId
    const globalRunAsCustomer = await InvoiceRemindersRunRepository.runDue({
      userId: accountantA,
      userRoles: [UserRole.CUSTOMER],
      platform: Platform.NEXT_API,
      data: { dryRun: true },
      logger,
      locale: defaultLocale,
    });
    expect(globalRunAsCustomer.success).toBe(false);
    if (!globalRunAsCustomer.success) {
      expect(globalRunAsCustomer.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Invalid stage ordering rejected
    const invalidOrder = await InvoiceReminderPolicyRepository.updatePolicy(
      accountantA,
      {
        companyId: companyA,
        action: "save_policy",
        enabled: true,
        excluded: false,
        preDueDays: 3,
        stage1Days: 14,
        stage2Days: 14,
        stage3Days: 30,
        holdReason: "disputed",
      },
      logger,
      defaultLocale,
    );
    expect(invalidOrder.success).toBe(false);
    if (!invalidOrder.success) {
      expect(invalidOrder.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // Accountant A enables companyA policy with preDueDays=3, stages 7/14/30
    const saveOk = await InvoiceReminderPolicyRepository.updatePolicy(
      accountantA,
      {
        companyId: companyA,
        action: "save_policy",
        enabled: true,
        excluded: false,
        preDueDays: 3,
        stage1Days: 7,
        stage2Days: 14,
        stage3Days: 30,
        customStage1Text:
          "Please quote the invoice reference on your transfer.",
        customStage2Text: null,
        customStage3Text: null,
        holdReason: "disputed",
      },
      logger,
      defaultLocale,
    );
    expect(saveOk.success).toBe(true);

    // CompanyB policy stays disabled, disabledCompany has explicit enabled=false
    await testDb.insert(paymentInvoiceReminderPolicies).values({
      companyId: disabledCompany,
      customerEmail: null,
      enabled: false,
      excluded: false,
      stage1Days: 7,
      stage2Days: 14,
      stage3Days: 30,
    });

    // Foreign invoice cannot have a hold set by companyA accountant
    await pg.exec(`
      INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, amount, currency, status, due_date, metadata) VALUES
        ('${invoiceForeignB}', '${accountantB}', '${companyB}', 'local-b', 'INV-B-100', 500.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-06-01T00:00:00Z', '{"customerEmail":"foreign@example.invalid","customerName":"Foreign Buyer"}'),
        ('${invoiceDisabledCo}', '${accountantB}', '${disabledCompany}', 'local-dis', 'INV-DIS-100', 400.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-06-01T00:00:00Z', '{"customerEmail":"optout-buyer@example.invalid","customerName":"Optout Buyer"}');
    `);
    // A person can still remind by hand: read the message, then send it.
    const byHand = {
      userId: accountantB,
      userRoles: [UserRole.ADMIN],
      platform: Platform.NEXT_API,
      logger,
      locale: defaultLocale,
    };
    const byHandSent: ReminderEmailTransportParams[] = [];
    const sendByHand: ReminderEmailTransport = async (mail) => {
      byHandSent.push(mail);
      return success({ messageId: "by-hand" });
    };
    const remindByHand = async (
      approvedMessages?: string[],
    ): Promise<
      Awaited<ReturnType<typeof InvoiceRemindersRunRepository.runDue>>
    > =>
      await InvoiceRemindersRunRepository.runDue({
        ...byHand,
        data: {
          companyId: companyB,
          invoiceId: invoiceForeignB,
          asOfDate: "2026-09-01",
          dryRun: !approvedMessages,
          approvedMessages,
        },
        sendEmail: sendByHand,
      });
    for (const stage of ["stage_1", "stage_2", "stage_3"]) {
      const shown = await remindByHand();
      const shownItem = shown.success ? shown.data.items[0] : undefined;
      expect(shownItem).toMatchObject({ stage, status: "preview" });
      const sent = await remindByHand([shownItem?.message?.reviewToken ?? ""]);
      expect(sent).toMatchObject({
        success: true,
        data: { sentCount: 1, items: [{ stage, status: "sent" }] },
      });
    }
    expect(byHandSent).toHaveLength(3);
    expect(await remindByHand()).toMatchObject({
      success: true,
      data: { previewCount: 0, items: [{ status: "skipped" }] },
    });
    // The scheduled run still leaves this company alone.
    const scheduled = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { companyId: companyB, asOfDate: "2026-09-02", dryRun: false },
      logger,
      locale: defaultLocale,
      sendEmail: sendByHand,
    });
    expect(scheduled).toMatchObject({ success: true, data: { items: [] } });
    expect(byHandSent).toHaveLength(3);

    const crossCompanyHold = await InvoiceReminderPolicyRepository.updatePolicy(
      accountantA,
      {
        companyId: companyA,
        action: "set_hold",
        invoiceId: invoiceForeignB,
        enabled: false,
        excluded: false,
        preDueDays: null,
        stage1Days: 7,
        stage2Days: 14,
        stage3Days: 30,
        holdReason: "disputed",
        holdNote: "Cross-tenant attempt",
      },
      logger,
      defaultLocale,
    );
    expect(crossCompanyHold.success).toBe(false);
    if (!crossCompanyHold.success) {
      expect(crossCompanyHold.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }
  });

  it("progresses an overdue invoice through pre_due, stage_1, stage_2, stage_3 with payment details and open balance", async () => {
    // Invoice due 2026-06-10 for 200.00 EUR, with 50.00 AR payment -> 150.00 EUR open
    await pg.exec(`
      INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, amount, currency, status, due_date, metadata) VALUES
        ('${invoiceProgression}', '${accountantA}', '${companyA}', 'local-prog', 'INV-2026-1001', 200.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-06-10T00:00:00Z', '{"customerEmail":"buyer@example.invalid","customerName":"Alpha Buyer","publicToken":"tok-prog-123"}');
    `);
    const partialJe = crypto.randomUUID();
    await pg.exec(`
      INSERT INTO journal_entries (id, company_id, source_id, source_type, status) VALUES
        ('${partialJe}', '${companyA}', '${invoiceProgression}', '${JournalSourceType.AR_PAYMENT}', '${JournalEntryStatus.POSTED}');
      INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, currency, amount) VALUES
        ('${partialJe}', '${arAccountA}', '${LineType.CREDIT}', 'EUR', 50.00);
    `);

    const sentEmails: RecordedEmail[] = [];
    const transport = createRecordingTransport(sentEmails);

    // 2026-06-07 -> -3 days -> pre_due
    const rPre = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { asOfDate: "2026-06-07", dryRun: false },
      logger,
      locale: defaultLocale,
      sendEmail: transport,
    });
    expect(rPre.success).toBe(true);
    if (rPre.success) {
      // Strictly skips disabledCompany and companyB!
      expect(rPre.data.items.every((i) => i.companyId === companyA)).toBe(true);
      expect(rPre.data.sentCount).toBe(1);
      expect(rPre.data.items[0]?.stage).toBe("pre_due");
      expect(rPre.data.items[0]?.openAmount).toBe("150.00");
    }
    expect(sentEmails).toHaveLength(1);
    expect(sentEmails[0]?.toEmail).toBe("buyer@example.invalid");
    expect(sentEmails[0]?.subject).toContain("INV-2026-1001");
    expect(sentEmails[0]?.text).toContain("€150.00");
    expect(sentEmails[0]?.text).toContain("DE89370400440532013000");
    expect(sentEmails[0]?.text).toContain("COBADEFFXXX");
    expect(sentEmails[0]?.text).not.toContain("Variable symbol");
    expect(sentEmails[0]?.text).toContain(
      `/invoice/${invoiceProgression}?token=tok-prog-123`,
    );

    // 2026-06-08 (-2 days, still pre_due) -> already sent, 0 new emails
    const rPreRepeat = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { asOfDate: "2026-06-08", dryRun: false },
      logger,
      locale: defaultLocale,
      sendEmail: transport,
    });
    expect(rPreRepeat.success).toBe(true);
    if (rPreRepeat.success) {
      expect(rPreRepeat.data.sentCount).toBe(0);
    }
    expect(sentEmails).toHaveLength(1);

    // 2026-06-17 (+7 days) -> stage_1 (includes customStage1Text)
    const rStage1 = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { asOfDate: "2026-06-17", dryRun: false },
      logger,
      locale: defaultLocale,
      sendEmail: transport,
    });
    expect(rStage1.success && rStage1.data.sentCount === 1).toBe(true);
    expect(sentEmails).toHaveLength(2);
    expect(sentEmails[1]?.text).toContain(
      "Please quote the invoice reference on your transfer.",
    );

    // 2026-06-24 (+14 days) -> stage_2
    const rStage2 = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { asOfDate: "2026-06-24", dryRun: false },
      logger,
      locale: defaultLocale,
      sendEmail: transport,
    });
    expect(rStage2.success && rStage2.data.sentCount === 1).toBe(true);
    expect(sentEmails).toHaveLength(3);

    // 2026-07-10 (+30 days) -> stage_3
    const rStage3 = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { asOfDate: "2026-07-10", dryRun: false },
      logger,
      locale: defaultLocale,
      sendEmail: transport,
    });
    expect(rStage3.success && rStage3.data.sentCount === 1).toBe(true);
    expect(sentEmails).toHaveLength(4);

    // Earlier date after stage_3 was sent must NEVER re-send stage_1 or stage_2
    const rBackward = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { asOfDate: "2026-06-24", dryRun: false },
      logger,
      locale: defaultLocale,
      sendEmail: transport,
    });
    expect(rBackward.success && rBackward.data.sentCount === 0).toBe(true);
    expect(sentEmails).toHaveLength(4);

    // Verify durable DB delivery rows
    const rows = await testDb
      .select()
      .from(paymentInvoiceReminderDeliveries)
      .where(
        eq(paymentInvoiceReminderDeliveries.invoiceId, invoiceProgression),
      );
    expect(rows).toHaveLength(4);
    expect(rows.every((r) => r.status === "sent" && r.attemptCount === 1)).toBe(
      true,
    );
  });

  it("retries failed deliveries cleanly (attemptCount 1 -> 2, failed -> sent)", async () => {
    await pg.exec(`
      INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, amount, currency, status, due_date, metadata) VALUES
        ('${invoiceRetry}', '${accountantA}', '${companyA}', 'local-retry', 'INV-2026-1002', 90.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-07-01T00:00:00Z', '{"customerEmail":"retry@example.invalid","customerName":"Retry Buyer"}');
    `);

    const sentEmails: RecordedEmail[] = [];
    const flakyTransport = createRecordingTransport(sentEmails, {
      failNext: 1,
    });

    const request = {
      userId: accountantA,
      userRoles: [UserRole.CUSTOMER],
      platform: Platform.NEXT_API,
      logger,
      locale: defaultLocale,
      sendEmail: flakyTransport,
    };
    const scope = {
      companyId: companyA,
      invoiceIds: [invoiceRetry],
      asOfDate: "2026-07-09",
    };
    const unreviewed = await InvoiceRemindersRunRepository.runDue({
      ...request,
      data: { ...scope, dryRun: false },
    });
    expect(unreviewed.success).toBe(false);
    const preview = await InvoiceRemindersRunRepository.runDue({
      ...request,
      data: { ...scope, dryRun: true },
    });
    expect(preview.success).toBe(true);
    const item = preview.success ? preview.data.items[0] : undefined;
    expect(item?.recipientEmail).toBe("retry@example.invalid");
    expect(item?.message?.text).toContain("€90.00");
    expect(item?.message?.previewText).toContain("€90.00");
    expect(item?.message?.previewText).not.toContain("IBAN");
    if (!item?.message) {
      return;
    }
    const selection = {
      ...scope,
      dryRun: false,
      approvedMessages: [item.message.reviewToken],
    };
    const stale = await InvoiceRemindersRunRepository.runDue({
      ...request,
      data: { ...selection, approvedMessages: ["0".repeat(64)] },
    });
    expect(stale).toMatchObject({
      success: true,
      data: { sentCount: 0, skippedCount: 1 },
    });

    // The transport fails on the first reviewed attempt.
    const first = await InvoiceRemindersRunRepository.runDue({
      ...request,
      data: selection,
    });
    expect(first.success).toBe(true);
    if (first.success) {
      const item = first.data.items.find((i) => i.invoiceId === invoiceRetry);
      expect(item?.status).toBe("failed");
      expect(item?.attemptCount).toBe(1);
    }
    expect(sentEmails).toHaveLength(0);

    const [failedRow] = await testDb
      .select()
      .from(paymentInvoiceReminderDeliveries)
      .where(eq(paymentInvoiceReminderDeliveries.invoiceId, invoiceRetry));
    expect(failedRow?.status).toBe("failed");
    expect(failedRow?.attemptCount).toBe(1);
    expect(failedRow?.lastError).toBe(
      scopedTranslation.scopedT(defaultLocale).t("errors.server.description"),
    );

    // Attempt 2 succeeds on the same delivery_key
    const second = await InvoiceRemindersRunRepository.runDue({
      ...request,
      data: selection,
    });
    expect(second.success).toBe(true);
    if (second.success) {
      const item = second.data.items.find((i) => i.invoiceId === invoiceRetry);
      expect(item?.status).toBe("sent");
      expect(item?.attemptCount).toBe(2);
    }
    expect(sentEmails).toHaveLength(1);
    expect(sentEmails[0]).toMatchObject({
      toEmail: item.recipientEmail,
      subject: item.message.subject,
      text: item.message.text,
    });

    const retryRows = await testDb
      .select()
      .from(paymentInvoiceReminderDeliveries)
      .where(eq(paymentInvoiceReminderDeliveries.invoiceId, invoiceRetry));
    expect(retryRows).toHaveLength(1);
    expect(retryRows[0]?.status).toBe("sent");
    expect(retryRows[0]?.attemptCount).toBe(2);
    expect(retryRows[0]?.lastError).toBeNull();
    expect(retryRows[0]?.sentAt).not.toBeNull();
  });

  it("enforces concurrent double-run idempotency (exactly 1 delivery & 1 email)", async () => {
    await pg.exec(`
      INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, amount, currency, status, due_date, metadata) VALUES
        ('${invoiceConcurrent}', '${accountantA}', '${companyA}', 'local-conc', 'INV-2026-1003', 310.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-08-01T00:00:00Z', '{"customerEmail":"conc@example.invalid","customerName":"Concurrent Buyer"}');
    `);

    const sentEmails: RecordedEmail[] = [];
    const slowTransport: ReminderEmailTransport = async (params) => {
      await new Promise((resolve) => setTimeout(resolve, 25));
      sentEmails.push({
        toEmail: params.toEmail,
        toName: params.toName,
        subject: params.subject,
        text: params.text,
        senderName: params.senderName,
      });
      return success({ messageId: `conc-${sentEmails.length}` });
    };

    const [run1, run2] = await Promise.all([
      InvoiceRemindersRunRepository.runDue({
        platform: Platform.CRON,
        data: { companyId: companyA, asOfDate: "2026-08-09", dryRun: false },
        logger,
        locale: defaultLocale,
        sendEmail: slowTransport,
      }),
      InvoiceRemindersRunRepository.runDue({
        platform: Platform.CRON,
        data: { companyId: companyA, asOfDate: "2026-08-09", dryRun: false },
        logger,
        locale: defaultLocale,
        sendEmail: slowTransport,
      }),
    ]);

    expect(run1.success && run2.success).toBe(true);
    const matchingEmails = sentEmails.filter(
      (e) => e.toEmail === "conc@example.invalid",
    );
    expect(matchingEmails).toHaveLength(1);

    const rows = await testDb
      .select()
      .from(paymentInvoiceReminderDeliveries)
      .where(eq(paymentInvoiceReminderDeliveries.invoiceId, invoiceConcurrent));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.status).toBe("sent");
    expect(rows[0]?.attemptCount).toBe(1);
  });

  it("stops automatically on settlement, dispute hold, and customer exclusion", async () => {
    await pg.exec(`
      INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, amount, currency, status, due_date, metadata) VALUES
        ('${invoiceSettled}', '${accountantA}', '${companyA}', 'local-settle', 'INV-2026-1004', 120.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-09-01T00:00:00Z', '{"customerEmail":"settle@example.invalid","customerName":"Settled Buyer"}'),
        ('${invoiceDisputed}', '${accountantA}', '${companyA}', 'local-disp', 'INV-2026-1005', 220.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-09-01T00:00:00Z', '{"customerEmail":"dispute@example.invalid","customerName":"Dispute Buyer"}'),
        ('${invoiceExcludedCustomer}', '${accountantA}', '${companyA}', 'local-excl', 'INV-2026-1006', 330.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-09-01T00:00:00Z', '{"customerEmail":"excluded@example.invalid","customerName":"Excluded Buyer"}');
    `);

    // Place a dispute hold on invoiceDisputed
    const holdRes = await InvoiceReminderPolicyRepository.updatePolicy(
      accountantA,
      {
        companyId: companyA,
        action: "set_hold",
        invoiceId: invoiceDisputed,
        enabled: false,
        excluded: false,
        preDueDays: null,
        stage1Days: 7,
        stage2Days: 14,
        stage3Days: 30,
        holdReason: "disputed",
        holdNote: "Customer opened billing inquiry",
      },
      logger,
      defaultLocale,
    );
    expect(holdRes.success).toBe(true);

    // Exclude customer `excluded@example.invalid`
    const exclRes = await InvoiceReminderPolicyRepository.updatePolicy(
      accountantA,
      {
        companyId: companyA,
        action: "upsert_customer_override",
        customerEmail: "EXCLUDED@EXAMPLE.INVALID",
        enabled: true,
        excluded: true,
        preDueDays: null,
        stage1Days: 7,
        stage2Days: 14,
        stage3Days: 30,
        holdReason: "disputed",
      },
      logger,
      defaultLocale,
    );
    expect(exclRes.success).toBe(true);

    // Run at stage_1 date (2026-09-09):
    // - invoiceSettled sends stage_1
    // - invoiceDisputed stops with stopReason='disputed'
    // - invoiceExcludedCustomer stops with stopReason='excluded'
    const sentEmails: RecordedEmail[] = [];
    const transport = createRecordingTransport(sentEmails);

    const runStage1 = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { companyId: companyA, asOfDate: "2026-09-09", dryRun: false },
      logger,
      locale: defaultLocale,
      sendEmail: transport,
    });
    expect(runStage1.success).toBe(true);
    expect(
      sentEmails.filter((e) => e.toEmail === "settle@example.invalid"),
    ).toHaveLength(1);
    expect(
      sentEmails.filter((e) => e.toEmail === "dispute@example.invalid"),
    ).toHaveLength(0);
    expect(
      sentEmails.filter((e) => e.toEmail === "excluded@example.invalid"),
    ).toHaveLength(0);

    const [dispDelivery] = await testDb
      .select()
      .from(paymentInvoiceReminderDeliveries)
      .where(eq(paymentInvoiceReminderDeliveries.invoiceId, invoiceDisputed));
    expect(dispDelivery?.status).toBe("stopped");
    expect(dispDelivery?.stopReason).toBe("disputed");

    const [exclDelivery] = await testDb
      .select()
      .from(paymentInvoiceReminderDeliveries)
      .where(
        eq(paymentInvoiceReminderDeliveries.invoiceId, invoiceExcludedCustomer),
      );
    expect(exclDelivery?.status).toBe("stopped");
    expect(exclDelivery?.stopReason).toBe("excluded");

    // Settle invoiceSettled in full via AR payment journal entry -> open balance = 0
    const fullJe = crypto.randomUUID();
    await pg.exec(`
      INSERT INTO journal_entries (id, company_id, source_id, source_type, status) VALUES
        ('${fullJe}', '${companyA}', '${invoiceSettled}', '${JournalSourceType.AR_PAYMENT}', '${JournalEntryStatus.POSTED}');
      INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, currency, amount) VALUES
        ('${fullJe}', '${arAccountA}', '${LineType.CREDIT}', 'EUR', 120.00);
    `);

    // Run at stage_2 date (2026-09-16): invoiceSettled MUST stop with stopReason='paid' and send 0 emails
    const runStage2 = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { companyId: companyA, asOfDate: "2026-09-16", dryRun: false },
      logger,
      locale: defaultLocale,
      sendEmail: transport,
    });
    expect(runStage2.success).toBe(true);
    expect(
      sentEmails.filter((e) => e.toEmail === "settle@example.invalid"),
    ).toHaveLength(1);

    const settledStage2 = await testDb
      .select()
      .from(paymentInvoiceReminderDeliveries)
      .where(
        and(
          eq(paymentInvoiceReminderDeliveries.invoiceId, invoiceSettled),
          eq(paymentInvoiceReminderDeliveries.stage, "stage_2"),
        ),
      );
    expect(settledStage2).toHaveLength(1);
    expect(settledStage2[0]?.status).toBe("stopped");
    expect(settledStage2[0]?.stopReason).toBe("paid");

    // Manual send-reminder surfaces automationState (policyEnabled, holdReason, lastDelivery)
    const manualDraft = await InvoiceSendReminderRepository.sendReminder(
      accountantA,
      { invoiceId: invoiceDisputed },
      { message: "Follow-up after dispute call" },
      logger,
      defaultLocale,
    );
    expect(manualDraft.success).toBe(true);
    if (manualDraft.success) {
      expect(manualDraft.data.automationState).toMatchObject({
        policyEnabled: true,
        customerExcluded: false,
        holdReason: "disputed",
        lastDeliveryStage: "stage_2",
        lastDeliveryStatus: "stopped",
        lastDeliveryStopReason: "disputed",
      });
    }

    // Release dispute hold -> invoiceDisputed resumes and sends cleanly
    const releaseRes = await InvoiceReminderPolicyRepository.updatePolicy(
      accountantA,
      {
        companyId: companyA,
        action: "release_hold",
        invoiceId: invoiceDisputed,
        enabled: false,
        excluded: false,
        preDueDays: null,
        stage1Days: 7,
        stage2Days: 14,
        stage3Days: 30,
        holdReason: "disputed",
      },
      logger,
      defaultLocale,
    );
    expect(releaseRes.success).toBe(true);

    const [releasedHold] = await testDb
      .select()
      .from(paymentInvoiceReminderHolds)
      .where(eq(paymentInvoiceReminderHolds.invoiceId, invoiceDisputed));
    expect(releasedHold?.releasedAt).not.toBeNull();

    const runAfterRelease = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { companyId: companyA, asOfDate: "2026-09-16", dryRun: false },
      logger,
      locale: defaultLocale,
      sendEmail: transport,
    });
    expect(runAfterRelease.success).toBe(true);
    expect(
      sentEmails.filter((e) => e.toEmail === "dispute@example.invalid"),
    ).toHaveLength(1);

    // Policy GET reflects overrides, holds, and delivery history
    const policyGet = await InvoiceReminderPolicyRepository.getPolicy(
      accountantA,
      { companyId: companyA, asOfDate: "2026-09-16" },
      logger,
      defaultLocale,
    );
    expect(policyGet.success).toBe(true);
    if (policyGet.success) {
      expect(policyGet.data.canManage).toBe(true);
      expect(policyGet.data.policy.enabled).toBe(true);
      expect(policyGet.data.customerOverrides).toHaveLength(1);
      expect(policyGet.data.customerOverrides[0]?.customerEmail).toBe(
        "excluded@example.invalid",
      );
      expect(policyGet.data.holds).toHaveLength(1);
      expect(policyGet.data.recentDeliveries.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("reminds from the earliest open instalment of a payment schedule", async () => {
    const invoice = crypto.randomUUID();
    const metadata = JSON.stringify({
      customerEmail: "instalments@example.invalid",
      customerName: "Instalment Buyer",
      paymentSchedule: [
        { dueDate: "2026-08-01", amount: 100 },
        { dueDate: "2026-12-31", amount: 100 },
      ],
    });
    await pg.exec(`
      INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, amount, currency, status, due_date, metadata) VALUES
        ('${invoice}', '${accountantA}', '${companyA}', 'local-inst', 'INV-2026-1077', 200.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-12-31T00:00:00Z', '${metadata}');
    `);
    const run = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { asOfDate: "2026-08-08", dryRun: true },
      logger,
      locale: defaultLocale,
      sendEmail: createRecordingTransport([]),
    });
    expect(run.success).toBe(true);
    if (run.success) {
      expect(
        run.data.items.find((item) => item.invoiceId === invoice),
      ).toMatchObject({
        dueDate: "2026-08-01",
        daysOverdue: 7,
        stage: "stage_1",
        openAmount: "200.00",
      });
    }
  });

  it("writes to the linked contact when the invoice carries no address", async () => {
    const invoice = crypto.randomUUID();
    const contact = crypto.randomUUID();
    await pg.exec(`
      INSERT INTO contact_partners (id, company_id, name, email) VALUES
        ('${contact}', '${companyA}', 'Contact Buyer', 'Contact@example.invalid');
      INSERT INTO payment_invoices (id, user_id, company_id, partner_id, provider_invoice_id, invoice_number, amount, currency, status, due_date) VALUES
        ('${invoice}', '${accountantA}', '${companyA}', '${contact}', 'local-contact', 'INV-2026-1078', 50.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-08-01T00:00:00Z');
    `);
    const run = await InvoiceRemindersRunRepository.runDue({
      platform: Platform.CRON,
      data: { asOfDate: "2026-08-08", dryRun: true },
      logger,
      locale: defaultLocale,
      sendEmail: createRecordingTransport([]),
    });
    expect(run.success).toBe(true);
    if (run.success) {
      expect(
        run.data.items.find((item) => item.invoiceId === invoice),
      ).toMatchObject({
        recipientEmail: "contact@example.invalid",
        status: "preview",
      });
    }
  });
});
