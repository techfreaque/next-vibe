/**
 * A recurring invoice from setup to billing: it writes a complete invoice per
 * date, once, skips a pause, and says what is in the way.
 */

import { count, eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import {
  companyPaymentSettings,
  paymentInvoiceLines,
  paymentInvoices,
  paymentTransactions,
  paymentWebhooks,
  recurringInvoiceSchedules,
} from "@/payment/db";
import {
  CheckoutMode,
  InvoiceStatus,
  PaymentProvider,
  PaymentStatus,
} from "@/payment/enum";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";
import { subscriptionBillingRows } from "@/subscription/admin/list/billing";
import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";

import recurringGet from "./[scheduleId]/get/definition";
import recurringToggle from "./[scheduleId]/toggle/definition";
import recurringUpdate from "./[scheduleId]/update/definition";
import recurringCreate, {
  type RecurringCreateRequest,
} from "./create/definition";
import { RecurringStatus } from "./enum";
import recurringList from "./list/definition";
import { RecurringListRepository } from "./list/repository";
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
    "pages company subscriptions alongside schedules without billing them again",
    async () => {
      const label = `Repeat ${crypto.randomUUID().slice(0, 8)}`;
      const dateOffset = (days: number): Date =>
        new Date(Date.now() + days * 86_400_000);
      const isoOffset = (days: number): string =>
        dateOffset(days).toISOString().slice(0, 10);
      const foreign = await createSalesFixture({
        ownerUserId: admin.id,
        name: `${label} outside company`,
        withChart: false,
      });
      expect(foreign).toBeTruthy();
      if (!foreign) {
        return;
      }
      const active = {
        currency: "EUR",
        interval: BillingInterval.MONTHLY,
        status: SubscriptionStatus.ACTIVE,
      } as const;
      const plans = [
        {
          ...active,
          provider: PaymentProvider.WHOP,
          amount: "12.00",
        },
        {
          ...active,
          provider: PaymentProvider.NOWPAYMENTS,
          amount: "29.00",
        },
        {
          ...active,
          provider: PaymentProvider.STRIPE,
          amount: "120.00",
          currency: "USD" as const,
          interval: BillingInterval.YEARLY,
        },
        {
          ...active,
          provider: PaymentProvider.WHOP,
          amount: "36.00",
          status: SubscriptionStatus.PAST_DUE,
        },
      ].map((plan) => ({
        ...plan,
        userId: crypto.randomUUID(),
        subscriptionId: crypto.randomUUID(),
        invoiceId: crypto.randomUUID(),
        paymentId: crypto.randomUUID(),
      }));
      const buyerPayments = plans.filter((plan) =>
        plan.provider === PaymentProvider.WHOP && plan.status === SubscriptionStatus.ACTIVE);
      const buyerPaymentIds = new Set(buyerPayments.map(({ paymentId }) => paymentId));
      const eventIds = buyerPayments.map(({ paymentId }) => `whop_payment_${paymentId}`);
      const userIds = plans.map(({ userId }) => userId);
      const memberId = crypto.randomUUID();
      let scheduleId: string | undefined;
      try {
        scheduleId = await createId({
          title: `${label} manual schedule`,
          nextRunDate: isoOffset(5),
        });
        await db.insert(users).values(
          [...userIds, memberId].map((id) => ({
            id,
            email: `repeat-${id}@example.test`,
            privateName: label,
            publicName: label,
            password: "unused",
            locale: defaultLocale,
          })),
        );
        await db.insert(companyMembers).values({
          companyId: company.companyId,
          userId: memberId,
          role: CompanyMemberRole.ACCOUNTANT,
          invitedByUserId: admin.id,
          isActive: true,
        });
        await db.insert(subscriptions).values(
          plans.map((plan) => ({
            id: plan.subscriptionId,
            userId: plan.userId,
            provider: plan.provider,
            providerSubscriptionId: plan.subscriptionId,
            planId: SubscriptionPlan.SUBSCRIPTION,
            billingInterval: plan.interval,
            status: plan.status,
            currentPeriodStart: dateOffset(-2),
            currentPeriodEnd:
              plan.status === SubscriptionStatus.PAST_DUE
                ? dateOffset(-1)
                : dateOffset(1),
            gracePeriodEndsAt:
              plan.status === SubscriptionStatus.PAST_DUE ? dateOffset(2) : null,
          })),
        );
        await db.insert(paymentTransactions).values(
          plans.map((plan) => ({
            id: plan.paymentId,
            userId: plan.userId,
            provider: plan.provider,
            providerSessionId:
              plan.provider === PaymentProvider.NOWPAYMENTS
                ? plan.subscriptionId
                : plan.paymentId,
            providerInvoiceId: plan.invoiceId,
            providerPaymentIntentId: plan.paymentId,
            mode:
              plan.provider === PaymentProvider.NOWPAYMENTS
                ? CheckoutMode.PAYMENT
                : CheckoutMode.SUBSCRIPTION,
            metadata: { type: "subscription", subscriptionId: plan.subscriptionId },
            status: PaymentStatus.SUCCEEDED,
            amount: plan.amount,
            currency: plan.currency,
          })),
        );
        await db.insert(paymentInvoices).values(
          plans.map((plan) => ({
            id: plan.invoiceId,
            companyId: company.companyId,
            userId: plan.userId,
            providerInvoiceId: plan.invoiceId,
            status: InvoiceStatus.PAID,
            amount: plan.amount,
            currency: plan.currency,
          })),
        );

        await db.insert(paymentWebhooks).values(buyerPayments.map(({ paymentId }) => ({
          providerEventId: `whop_payment_${paymentId}`,
          eventType: "invoice.paid",
          processed: true,
          data: { data: { id: paymentId, payment_totals: {
            presentment_total: { amount: "15.00", currency: "usd", decimals: 2 },
          } } },
        })));
        const query = { companyId: company.companyId, search: label };
        const forecasts = await subscriptionBillingRows(db, company.companyId, new Date(), {
        });
        expect(forecasts).toEqual(expect.arrayContaining(buyerPayments.map((plan) =>
          expect.objectContaining({ id: plan.subscriptionId, total: 12, currency: "EUR" }))));
        const page = (pageNumber: number) =>
          sendTestRequest({
            endpoint: recurringList.GET,
            user: admin,
            data: { ...query, page: pageNumber, pageSize: 2 },
            ...context,
          });
        const pages = await Promise.all([page(1), page(2), page(3)]);
        for (const [index, response] of pages.entries()) {
          expect(response.success && response.data.total).toBe(5);
          expect(response.success && response.data.companyEnabled).toBe(true);
          expect(response.success && response.data.currentPage).toBe(index + 1);
          expect(response.success && response.data.schedules).toHaveLength(
            index === 2 ? 1 : 2,
          );
          expect(
            response.success &&
              response.data.view?.blocks.map(({ source, result }) => [
                source.figure,
                result?.kind === "scalar" && result.current.value,
              ]),
          ).toEqual([
            ["recurringMonthly", 297.5],
            ["recurringRunning", 3],
            ["recurringDueSoon", 3],
            ["recurringOverdue", 1],
          ]);
          const monthly =
            response.success && response.data.view?.blocks[0]?.result;
          // EUR leads, USD stays apart.
          expect(monthly).toMatchObject({
            unit: { currency: "EUR" },
            more: [{ value: 25, unit: { currency: "USD" } }],
          });
        }
        const rows = pages.flatMap((page) =>
          page.success ? page.data.schedules : [],
        );
        expect(rows).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ id: scheduleId, source: "own" }),
            ...plans.map((plan) =>
                expect.objectContaining({
                  id: plan.subscriptionId,
                  userId: plan.userId,
                  source: plan.provider,
                  invoiceId: plan.invoiceId,
                  total: buyerPaymentIds.has(plan.paymentId) ? 15 : Number(plan.amount),
                  currency: buyerPaymentIds.has(plan.paymentId) ? "USD" : plan.currency,
                }),
            ),
          ]),
        );
        const ending = await sendTestRequest({
          endpoint: recurringList.GET,
          user: admin,
          data: { ...query, status: RecurringStatus.PAUSED },
          ...context,
        });
        expect(ending.success && ending.data.schedules).toMatchObject([
          { source: PaymentProvider.NOWPAYMENTS, status: RecurringStatus.ENDING },
        ]);
        const memberList = await RecurringListRepository.listSchedules(
          { id: memberId, roles: [UserRole.CUSTOMER] },
          query,
          logger,
          defaultLocale,
        );
        expect(memberList.success && memberList.data.schedules).toMatchObject([
          { id: scheduleId, source: "own" },
        ]);
        const foreignList = await sendTestRequest({
          endpoint: recurringList.GET,
          user: admin,
          data: { ...query, companyId: foreign.companyId },
          ...context,
        });
        expect(foreignList.success && foreignList.data.schedules).toEqual([]);
        const invoiceCount = () =>
          db
            .select({ total: count() })
            .from(paymentInvoices)
            .where(eq(paymentInvoices.companyId, company.companyId));
        const before = await invoiceCount();
        const billed = await run(isoOffset(1));
        expect(billed.processedCount).toBe(0);
        expect(await invoiceCount()).toEqual(before);
      } finally {
        if (scheduleId) {
          await toggle(scheduleId, false);
        }
        await deleteSalesFixture(foreign.companyId);
        await db.delete(paymentWebhooks).where(inArray(paymentWebhooks.providerEventId, eventIds));
        await db.delete(paymentInvoices).where(inArray(
          paymentInvoices.id,
          plans.map(({ invoiceId }) => invoiceId),
        ));
        await db.delete(paymentTransactions).where(inArray(
          paymentTransactions.id,
          plans.map(({ paymentId }) => paymentId),
        ));
        await db.delete(subscriptions).where(inArray(subscriptions.userId, userIds));
        await db.delete(companyMembers).where(eq(companyMembers.userId, memberId));
        await db.delete(users).where(inArray(users.id, [...userIds, memberId]));
      }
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
