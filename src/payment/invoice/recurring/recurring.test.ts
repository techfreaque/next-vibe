/**
 * A recurring invoice from setup to billing: it writes a complete invoice per
 * date, once, skips a pause, and says what is in the way.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { contactPartners } from "@/contacts/db";
import {
  companyPaymentSettings,
  paymentInvoiceLines,
  paymentInvoices,
  recurringInvoiceSchedules,
} from "@/payment/db";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";

import recurringGet from "./[scheduleId]/get/definition";
import recurringToggle from "./[scheduleId]/toggle/definition";
import recurringUpdate from "./[scheduleId]/update/definition";
import recurringCreate, {
  type RecurringCreateRequest,
} from "./create/definition";
import { RecurringStatus } from "./enum";
import recurringList from "./list/definition";
import { runDueRecurringInvoices } from "./shared/engine";
import { todayIso } from "./shared/schedule-math";

const TIMEOUT = 90_000;
const logger = createEndpointLogger(false, defaultLocale);
const context = { toolExecutionContext: undefined } as const;

describe("Recurring invoices", () => {
  let admin: JwtPrivatePayloadType;
  let company: SalesFixture;
  let withEmail = "";
  let withoutEmail = "";

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const fixture = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Recurring ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(fixture).toBeTruthy();
    if (!fixture) {
      return;
    }
    company = fixture;
    const rows = await db
      .insert(contactPartners)
      .values([
        {
          companyId: company.companyId,
          name: "Northwind GmbH",
          email: "billing@example.com",
          isCustomer: true,
        },
        {
          companyId: company.companyId,
          name: "Southwind GmbH",
          isCustomer: true,
        },
      ])
      .returning({ id: contactPartners.id });
    [withEmail, withoutEmail] = rows.map(({ id }) => id);
  }, TIMEOUT);

  afterAll(async () => {
    await deleteSalesFixture(company.companyId);
  }, TIMEOUT);

  const request = (
    change: Partial<RecurringCreateRequest> = {},
  ): RecurringCreateRequest => ({
    companyId: company.companyId,
    partnerId: withEmail,
    lineItems: [
      { description: "Hosting", quantity: 2, unitPrice: 100, taxRate: 0.19 },
      { description: "Support", quantity: 1, unitPrice: 50, taxRate: 0.19 },
    ],
    frequency: "MONTHLY",
    nextRunDate: todayIso(),
    delivery: "DRAFT",
    isEnabled: true,
    ...change,
  });
  const create = (
    change?: Partial<RecurringCreateRequest>,
  ): ReturnType<typeof sendTestRequest<typeof recurringCreate.POST>> =>
    sendTestRequest({
      endpoint: recurringCreate.POST,
      user: admin,
      data: request(change),
      ...context,
    });
  const createId = async (
    change?: Partial<RecurringCreateRequest>,
  ): Promise<string> => {
    const created = await create(change);
    expect(created.success).toBe(true);
    return created.success ? created.data.scheduleId : "";
  };
  const row = async (
    id: string,
  ): Promise<typeof recurringInvoiceSchedules.$inferSelect | undefined> => {
    const [found] = await db
      .select()
      .from(recurringInvoiceSchedules)
      .where(eq(recurringInvoiceSchedules.id, id));
    return found;
  };
  const run = (
    asOfDate = todayIso(),
  ): ReturnType<typeof runDueRecurringInvoices> =>
    runDueRecurringInvoices({
      companyId: company.companyId,
      asOfDate,
      dryRun: false,
      actorUserId: admin.id,
      logger,
    });
  const toggle = (
    scheduleId: string,
    isEnabled: boolean,
  ): ReturnType<typeof sendTestRequest<typeof recurringToggle.POST>> =>
    sendTestRequest({
      endpoint: recurringToggle.POST,
      user: admin,
      urlPathParams: { scheduleId },
      data: { isEnabled },
      ...context,
    });

  it(
    "switches the company on with the first one and bills every line once",
    async () => {
      const id = await createId();
      const [settings] = await db
        .select({ on: companyPaymentSettings.recurringInvoicesEnabled })
        .from(companyPaymentSettings)
        .where(eq(companyPaymentSettings.companyId, company.companyId));
      expect(settings?.on).toBe(true);

      const runs = await Promise.all([run(), run()]);
      const billed = runs
        .flatMap(({ items }) => items)
        .filter(({ scheduleId }) => scheduleId === id);
      expect(billed.map(({ status }) => status)).toEqual(["created"]);
      const invoiceId = billed[0]?.invoiceId ?? "";
      const [invoice] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, invoiceId));
      expect(invoice?.partnerId).toBe(withEmail);
      expect(Number(invoice?.amount)).toBe(297.5);
      const lines = await db
        .select()
        .from(paymentInvoiceLines)
        .where(eq(paymentInvoiceLines.invoiceId, invoiceId));
      expect(lines).toHaveLength(2);

      const record = await sendTestRequest({
        endpoint: recurringGet.GET,
        user: admin,
        urlPathParams: { scheduleId: id },
        ...context,
      });
      expect(record.success && record.data.invoices.map((i) => i.id)).toEqual([
        invoiceId,
      ]);
      expect(record.success && record.data.schedule.total).toBe(297.5);
      await toggle(id, false);
    },
    TIMEOUT,
  );

  it(
    "leaves a company alone that is switched off",
    async () => {
      const id = await createId();
      await db
        .update(companyPaymentSettings)
        .set({ recurringInvoicesEnabled: false })
        .where(eq(companyPaymentSettings.companyId, company.companyId));
      const { processedCount } = await run();
      expect(processedCount).toBe(0);
      // A second active one does not flip the switch for the first.
      const second = await createId();
      const { processedCount: still } = await run();
      expect(still).toBe(0);
      await toggle(id, false);
      await toggle(second, false);
      await toggle(id, true);
      const { processedCount: started } = await run();
      expect(started).toBe(1);
      await toggle(id, false);
    },
    TIMEOUT,
  );

  it(
    "skips the dates of a pause and keeps the agreed day",
    async () => {
      const id = await createId();
      await toggle(id, false);
      await db
        .update(recurringInvoiceSchedules)
        .set({ nextRunDate: "2026-01-31", anchorDay: 31 })
        .where(eq(recurringInvoiceSchedules.id, id));
      expect((await toggle(id, true)).success).toBe(true);
      const resumed = await row(id);
      expect((resumed?.nextRunDate ?? "") >= todayIso()).toBe(true);
      expect(Number(resumed?.nextRunDate.slice(8))).toBeGreaterThanOrEqual(28);
      await toggle(id, false);
    },
    TIMEOUT,
  );

  it(
    "changes the next invoice and lists what is active",
    async () => {
      const id = await createId({ title: "Findable retainer" });
      const { companyId, isEnabled, ...saved } = request();
      expect(companyId && isEnabled).toBeTruthy();
      const updated = await sendTestRequest({
        endpoint: recurringUpdate.PATCH,
        user: admin,
        urlPathParams: { scheduleId: id },
        data: {
          ...saved,
          title: "Findable retainer",
          partnerId: withoutEmail,
          lineItems: [
            { description: "Rent", quantity: 1, unitPrice: 800, taxRate: 0 },
          ],
        },
        ...context,
      });
      expect(updated.success).toBe(true);
      const list = await sendTestRequest({
        endpoint: recurringList.GET,
        user: admin,
        data: {
          companyId: company.companyId,
          search: "findable",
          status: RecurringStatus.ACTIVE,
        },
        ...context,
      });
      expect(list.success && list.data.schedules).toMatchObject([
        { id, customerName: "Southwind GmbH", total: 800 },
      ]);
      await toggle(id, false);
    },
    TIMEOUT,
  );

  it(
    "says what is wrong before anything is saved",
    async () => {
      const refused = await Promise.all([
        create({ nextRunDate: "2026-01-01" }),
        create({ endDate: "2026-01-01" }),
        create({ partnerId: withoutEmail, delivery: "ISSUE_AND_EMAIL" }),
        create({ partnerId: crypto.randomUUID() }),
      ]);
      expect(refused.map(({ success }) => success)).toEqual([
        false,
        false,
        false,
        false,
      ]);
    },
    TIMEOUT,
  );

  it(
    "reports a contact that is gone and keeps the date",
    async () => {
      const id = await createId();
      const before = await row(id);
      await db
        .update(recurringInvoiceSchedules)
        .set({ partnerId: null })
        .where(eq(recurringInvoiceSchedules.id, id));
      const { failedCount, items } = await run();
      expect(failedCount).toBe(1);
      expect(items[0]?.error).toBeTruthy();
      expect((await row(id))?.nextRunDate).toBe(before?.nextRunDate ?? "");
      await toggle(id, false);
    },
    TIMEOUT,
  );
});
