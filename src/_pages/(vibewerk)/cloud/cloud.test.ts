/**
 * An order from the form to its end, against a real database. Mails and the
 * payment providers are stand-ins, invoices and books are real.
 */

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { and, eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";

import { companies, companyMembers } from "@/companies/db";
import * as quota from "@/contact/intake-rate-limit";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import * as platformMail from "@/messenger/system-mailbox/platform-send";
import {
  paymentInvoices,
  paymentTransactions,
  recurringInvoiceSchedules,
} from "@/payment/db";
import { InvoiceStatus, PaymentProvider } from "@/payment/enum";
import * as checkout from "@/payment/invoice/shared/online-checkout";
import * as availability from "@/payment/providers/availability";
import { catalogProducts } from "@/products/db";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";

import { prices } from "../offer";
import { site } from "../site";
import { CloudCheckRepository } from "./check/repository";
import { vibewerkCloudDomains, vibewerkCloudOrders } from "./db";
import {
  CloudNameState,
  CloudOrderAction,
  type CloudOrderActionValue,
  CloudOrderStatus,
  CloudPaymentMethod,
  CloudSetupTaskDB,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { CloudMineRepository } from "./mine/repository";
import type { CloudOrderRequest } from "./order/definition";
import { CloudOrderRepository } from "./order/repository";
import type { CloudOrderPatchRequest } from "./orders/[orderId]/definition";
import orderDefinition from "./orders/[orderId]/definition";
import { CloudOrderDetailRepository } from "./orders/[orderId]/repository";
import ordersDefinition from "./orders/definition";
import { CloudProductsRepository } from "./products/repository";
import { CloudRunRepository } from "./run/repository";
import { UNPAID_ORDER_DAYS } from "./shared/payment-progress";

const TIMEOUT = 90_000;
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const run = crypto.randomUUID().slice(0, 8);
const outsider: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserRole.CUSTOMER],
};

let admin: JwtPrivatePayloadType;
let seller: SalesFixture;
let waitSeconds = 0;
const customerMails: string[] = [];
const teamMails: string[] = [];
const createdCompanies = new Set<string>();

const request = (
  name: string,
  change: Partial<CloudOrderRequest> = {},
): CloudOrderRequest => ({
  instanceName: `${name}-${run}`,
  companyName: `Muster ${name} ${run}`,
  addressLine1: "Hauptstraße 1",
  postalCode: "10115",
  city: "Berlin",
  country: "DE",
  email: "rechnung@example.com",
  paymentMethod: CloudPaymentMethod.TRANSFER,
  ...change,
});
const place = (
  data: CloudOrderRequest,
): ReturnType<typeof CloudOrderRepository.placeOrder> =>
  CloudOrderRepository.placeOrder(
    admin,
    data,
    undefined,
    logger,
    defaultLocale,
  );

async function placed(data: CloudOrderRequest): Promise<string> {
  const result = await place(data);
  expect(result.success, result.message).toBe(true);
  return result.success ? result.data.id : "";
}

const change = (
  orderId: string,
  data: CloudOrderPatchRequest,
): ReturnType<typeof CloudOrderDetailRepository.update> =>
  CloudOrderDetailRepository.update(
    orderId,
    data,
    admin.id,
    logger,
    defaultLocale,
  );

async function step(
  orderId: string,
  action: typeof CloudOrderActionValue,
): Promise<void> {
  const result = await change(orderId, { action });
  expect(result.success, result.message).toBe(true);
}

async function row(
  orderId: string,
): Promise<typeof vibewerkCloudOrders.$inferSelect> {
  const [order] = await db
    .select()
    .from(vibewerkCloudOrders)
    .where(eq(vibewerkCloudOrders.id, orderId));
  createdCompanies.add(order.companyId);
  return order;
}

async function invoiceOf(
  orderId: string,
): Promise<typeof paymentInvoices.$inferSelect> {
  const { invoiceId } = await row(orderId);
  const [invoice] = await db
    .select()
    .from(paymentInvoices)
    .where(eq(paymentInvoices.id, invoiceId ?? ""));
  return invoice;
}

/** What a recorded payment does to the invoice. */
async function markPaid(orderId: string): Promise<void> {
  const invoice = await invoiceOf(orderId);
  await db
    .update(paymentInvoices)
    .set({ status: InvoiceStatus.PAID })
    .where(eq(paymentInvoices.id, invoice.id));
}

const checkName = (
  instanceName: string,
  country = "DE",
): ReturnType<typeof CloudCheckRepository.check> =>
  CloudCheckRepository.check({ instanceName, country }, logger, defaultLocale);

const progress = (): ReturnType<typeof CloudRunRepository.run> =>
  CloudRunRepository.run(logger, defaultLocale);

beforeAll(async () => {
  admin = await resolveTestAdminUser();
  const fixture = await createSalesFixture({
    ownerUserId: admin.id,
    name: `Vibewerk seller ${run}`,
  });
  expect(fixture).toBeTruthy();
  if (!fixture) {
    return;
  }
  seller = fixture;
  spyOn(quota, "consumePublicContactQuota").mockImplementation(() =>
    Promise.resolve(waitSeconds),
  );
  spyOn(EmailSendingRepository, "sendEmail").mockImplementation((mail) => {
    customerMails.push(`${mail.toEmail}|${mail.subject}`);
    return Promise.resolve(
      success({
        result: {
          messageId: "test",
          accountId: "test",
          accountName: "test",
          accepted: [mail.toEmail],
          rejected: [],
          response: "ok",
        },
      }),
    );
  });
  spyOn(platformMail, "sendViaPlatformMailer").mockImplementation((mail) => {
    teamMails.push(mail.subject);
    return Promise.resolve({ ok: true, detail: "ok" });
  });
  spyOn(availability, "getCheckoutProviders").mockResolvedValue([
    PaymentProvider.WHOP,
  ]);
  spyOn(checkout, "readInvoiceClearingAccount").mockResolvedValue("clearing");
  spyOn(checkout, "prepareInvoiceCheckout").mockResolvedValue(
    success({
      invoiceId: "test",
      sessionId: "ch_test",
      paymentUrl: "https://pay.example.com/ch_test",
      amountCents: 0,
      currency: "EUR",
      reused: false,
    }),
  );
}, TIMEOUT);

afterAll(async () => {
  mock.restore();
  const orders = await db
    .select()
    .from(vibewerkCloudOrders)
    .where(eq(vibewerkCloudOrders.sellerCompanyId, seller.companyId));
  const customers = [
    ...new Set([...createdCompanies, ...orders.map((o) => o.companyId)]),
  ];
  await db
    .delete(vibewerkCloudOrders)
    .where(eq(vibewerkCloudOrders.sellerCompanyId, seller.companyId));
  await db
    .delete(recurringInvoiceSchedules)
    .where(eq(recurringInvoiceSchedules.companyId, seller.companyId));
  await deleteSalesFixture(seller.companyId);
  if (customers.length) {
    await db
      .delete(companyMembers)
      .where(inArray(companyMembers.companyId, customers));
    await db.delete(companies).where(inArray(companies.id, customers));
  }
}, TIMEOUT);

describe("Vibewerk Cloud", () => {
  it(
    "is closed until the products exist, and then sells at the page's prices",
    async () => {
      const closed = await place(request("closed"));
      expect(closed.success).toBe(false);
      expect(closed.message).toBe(t("errors.closed"));

      const written = await CloudProductsRepository.write(
        admin.id,
        { companyId: seller.companyId },
        logger,
        defaultLocale,
      );
      expect(written.success, written.message).toBe(true);
      const again = await CloudProductsRepository.write(
        admin.id,
        { companyId: seller.companyId },
        logger,
        defaultLocale,
      );
      expect(again.success).toBe(true);
      const products = await db
        .select({ price: catalogProducts.basePrice, sku: catalogProducts.sku })
        .from(catalogProducts)
        .where(eq(catalogProducts.companyId, seller.companyId));
      expect(
        products
          .filter(({ sku }) => sku?.startsWith("vibewerk-cloud"))
          .map(({ price }) => price)
          .toSorted((a, b) => a - b),
      ).toEqual([prices.ourServerMonthly, prices.setup]);
    },
    TIMEOUT,
  );

  it("says whether a name is free and what the first invoice costs", async () => {
    const free = await checkName(`Free-${run}`);
    expect(free.success && free.data).toMatchObject({
      name: CloudNameState.FREE,
      open: true,
      methods: [CloudPaymentMethod.TRANSFER, CloudPaymentMethod.CARD],
      taxRate: 0.19,
      total: 2011.1,
    });
    const reserved = await checkName("admin");
    expect(reserved.success && reserved.data.name).toBe(CloudNameState.TAKEN);
    const invalid = await checkName("a_b");
    expect(invalid.success && invalid.data.name).toBe(CloudNameState.INVALID);
  });

  it(
    "takes a transfer order without an invoice and issues it on our click",
    async () => {
      const orderId = await placed(request("transfer"));
      let order = await row(orderId);
      expect(order.status).toBe(CloudOrderStatus.REQUESTED);
      expect(order.invoiceId).toBeNull();
      expect(teamMails.at(-1)).toContain("Muster transfer");

      const taken = await place(
        request("transfer", { companyName: `Another ${run}` }),
      );
      expect(taken.success).toBe(false);
      expect(taken.message).toBe(t("errors.name.taken"));
      const second = await place(
        request("second", { companyName: request("transfer").companyName }),
      );
      expect(second.success).toBe(false);
      expect(second.message).toBe(t("errors.openOrder"));

      // A step that does not belong to the state changes nothing.
      expect(
        (await change(orderId, { action: CloudOrderAction.READY })).success,
      ).toBe(false);

      // Two clicks at once: one invoice.
      const clicks = await Promise.all([
        change(orderId, { action: CloudOrderAction.CONFIRM }),
        change(orderId, { action: CloudOrderAction.CONFIRM }),
      ]);
      expect(clicks.some(({ success: ok }) => ok)).toBe(true);
      const invoice = await invoiceOf(orderId);
      expect(invoice.status).toBe(InvoiceStatus.OPEN);
      expect(invoice.invoiceNumber).toBeTruthy();
      expect(Number(invoice.amount)).toBe(2011.1);
      order = await row(orderId);
      expect(order.status).toBe(CloudOrderStatus.AWAITING_PAYMENT);
      const all = await db
        .select({ id: paymentInvoices.id })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.partnerId, order.partnerId));
      expect(all).toHaveLength(1);
      await step(orderId, CloudOrderAction.END);
      expect((await invoiceOf(orderId)).status).toBe(InvoiceStatus.VOID);
    },
    TIMEOUT,
  );

  it(
    "goes from paid to ready, paused and ended, and leads only to the stored domain",
    async () => {
      const orderId = await placed(
        request("card", { paymentMethod: CloudPaymentMethod.CARD }),
      );
      const draft = await invoiceOf(orderId);
      expect(draft.status).toBe(InvoiceStatus.DRAFT);
      expect(draft.invoiceNumber).toBeNull();

      const before = customerMails.length;
      expect(await progress()).toMatchObject({ data: { advanced: 0 } });
      await markPaid(orderId);
      expect(await progress()).toMatchObject({ data: { advanced: 1 } });
      expect(await progress()).toMatchObject({ data: { advanced: 0 } });
      expect(customerMails.length).toBe(before + 1);

      await step(orderId, CloudOrderAction.START);
      expect((await row(orderId)).assigneeUserId).toBe(admin.id);

      const noDomain = await change(orderId, {
        action: CloudOrderAction.READY,
      });
      expect(noDomain.message).toBe(t("errors.domainMissing"));
      for (const wrong of [
        "http://kunde.example.com",
        "kunde.example.com/path",
        "kunde.example.com:8443",
        "user@kunde.example.com",
        "10.0.0.1",
        site.domain,
      ]) {
        expect(
          (await change(orderId, { instanceDomain: wrong })).message,
          wrong,
        ).toBe(t("errors.domain", site));
      }
      const domain = `card-${run}.example.com`;
      expect(
        (await change(orderId, { instanceDomain: `https://${domain}` }))
          .success,
      ).toBe(true);
      const unfinished = await change(orderId, {
        checklist: CloudSetupTaskDB.slice(1),
        action: CloudOrderAction.READY,
      });
      expect(unfinished.message).toBe(t("errors.checklist"));
      expect(await CloudMineRepository.readSignInTarget(admin.id)).toBeNull();

      const ready = await change(orderId, {
        checklist: [...CloudSetupTaskDB],
        action: CloudOrderAction.READY,
      });
      expect(ready.success, ready.message).toBe(true);
      expect(customerMails.at(-1)).toContain(domain);
      const { scheduleId, companyId } = await row(orderId);
      const schedule = async (): Promise<
        typeof recurringInvoiceSchedules.$inferSelect
      > =>
        (
          await db
            .select()
            .from(recurringInvoiceSchedules)
            .where(eq(recurringInvoiceSchedules.id, scheduleId ?? ""))
        )[0];
      expect(await schedule()).toBeTruthy();
      expect(await CloudMineRepository.readSignInTarget(admin.id)).toBe(
        `https://${domain}/`,
      );
      expect(
        await CloudMineRepository.readSignInTarget(outsider.id),
      ).toBeNull();

      await step(orderId, CloudOrderAction.PAUSE);
      expect(await CloudMineRepository.readSignInTarget(admin.id)).toBeNull();
      await step(orderId, CloudOrderAction.RESUME);
      await step(orderId, CloudOrderAction.END);
      expect((await row(orderId)).status).toBe(CloudOrderStatus.ENDED);
      const domains = await db
        .select()
        .from(vibewerkCloudDomains)
        .where(eq(vibewerkCloudDomains.companyId, companyId));
      expect(domains).toEqual([]);
      expect((await invoiceOf(orderId)).status).toBe(InvoiceStatus.PAID);
    },
    TIMEOUT,
  );

  it(
    "ends unpaid online orders after two weeks and never an issued invoice",
    async () => {
      const online = await placed(
        request("late", { paymentMethod: CloudPaymentMethod.CARD }),
      );
      const transfer = await placed(request("debt"));
      await step(transfer, CloudOrderAction.CONFIRM);
      const old = new Date(Date.now() - (UNPAID_ORDER_DAYS + 1) * 86_400_000);
      await db
        .update(vibewerkCloudOrders)
        .set({ createdAt: old })
        .where(inArray(vibewerkCloudOrders.id, [online, transfer]));
      expect(await progress()).toMatchObject({ data: { expired: 1 } });
      expect((await row(online)).status).toBe(CloudOrderStatus.ENDED);
      expect((await invoiceOf(online)).status).toBe(InvoiceStatus.VOID);
      expect((await row(transfer)).status).toBe(
        CloudOrderStatus.AWAITING_PAYMENT,
      );
    },
    TIMEOUT,
  );

  it("shows and lets pay only the own orders", async () => {
    const own = await CloudMineRepository.readInstances(
      admin,
      logger,
      defaultLocale,
    );
    const open =
      own.success && own.data.instances.find((instance) => instance.due);
    expect(open).toBeTruthy();
    // Issued invoices are listed, a draft or a void one never is.
    const listed = own.success
      ? own.data.instances.flatMap(({ invoices }) => invoices)
      : [];
    expect(listed.length).toBeGreaterThan(0);
    const hidden = await db
      .select({ id: paymentInvoices.id })
      .from(paymentInvoices)
      .where(
        and(
          inArray(
            paymentInvoices.id,
            listed.map(({ id }) => id),
          ),
          inArray(paymentInvoices.status, [
            InvoiceStatus.DRAFT,
            InvoiceStatus.VOID,
          ]),
        ),
      );
    expect(hidden).toEqual([]);
    const foreign = await CloudMineRepository.readInstances(
      outsider,
      logger,
      defaultLocale,
    );
    expect(foreign.success && foreign.data.instances).toEqual([]);
    const pay = await CloudMineRepository.openPayment(
      outsider,
      {
        orderId: open ? open.id : "",
        paymentMethod: CloudPaymentMethod.CARD,
      },
      undefined,
      logger,
      defaultLocale,
    );
    expect(pay.success).toBe(false);
    expect(pay.message).toBe(t("errors.notFound.description"));
    const payments = await db
      .select({ id: paymentTransactions.id })
      .from(paymentTransactions)
      .where(eq(paymentTransactions.userId, outsider.id));
    expect(payments).toEqual([]);
  });

  it("shares the limit against junk with the contact form", async () => {
    waitSeconds = 30;
    const limited = await place(request("junk"));
    waitSeconds = 0;
    expect(limited.success).toBe(false);
    expect(limited.message).toBe(t("errors.limited", { seconds: 30 }));
  });

  it("lets only administrators read all orders or set a domain", () => {
    for (const endpoint of [
      ordersDefinition.GET,
      orderDefinition.GET,
      orderDefinition.PATCH,
    ]) {
      expect([...endpoint.allowedRoles]).toEqual([UserRole.ADMIN]);
    }
  });
});
