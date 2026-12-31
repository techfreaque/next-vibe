/**
 * Card and crypto payment of a company invoice against a real database:
 * the server decides the amount, money counts once, part payments and refunds
 * reach the books.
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
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import { contactPartners } from "@/contacts/db";
import {
  paymentAccountingOffers,
  paymentAccountingPostings,
} from "@/payment/accounting/db";
import {
  paymentInvoiceLines,
  paymentInvoices,
  paymentRefunds,
  paymentTransactions,
  paymentWebhooks,
} from "@/payment/db";
import {
  InvoiceStatus,
  PaymentProvider,
  PaymentStatus,
} from "@/payment/enum";
import * as availability from "@/payment/providers/availability";
import { settleNowPaymentsPartialCredit } from "@/payment/providers/nowpayments/partial-credit";
import { NOWPaymentsProvider } from "@/payment/providers/nowpayments/repository";
import type {
  InvoiceCheckoutParams,
  WebhookEvent,
} from "@/payment/providers/types";
import { WhopProvider } from "@/payment/providers/whop/repository";
import { PaymentRepository } from "@/payment/repository";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";
import {
  createProjectsCompany,
  deleteProjectsCompany,
} from "@/projects/tests/fixture";

import { prepareInvoiceCheckout } from "./online-checkout";

const TIMEOUT = 60_000;
const logger = createEndpointLogger(false, defaultLocale);
const { WHOP, NOWPAYMENTS } = PaymentProvider;
const returnUrl = "https://example.com/en-GLOBAL/order";

let admin: JwtPrivatePayloadType;
let companyId = "";
let partnerId = "";
let clearingId = "";
const sessions: string[] = [];
const events: string[] = [];
const opened: InvoiceCheckoutParams[] = [];

function open(provider: string) {
  return (params: InvoiceCheckoutParams) => {
    const sessionId = `${provider}_${crypto.randomUUID()}`;
    sessions.push(sessionId);
    opened.push(params);
    return Promise.resolve(
      success({
        sessionId,
        url: `https://pay.example.com/${sessionId}`,
        buyerUrl: `https://pay.example.com/${sessionId}?email=x`,
      }),
    );
  };
}

beforeAll(async () => {
  admin = await resolveTestAdminUser();
  const created = await createProjectsCompany({
    ownerUserId: admin.id,
    name: `Online payment ${crypto.randomUUID().slice(0, 8)}`,
  });
  if (!created) {
    return;
  }
  ({ companyId, partnerId } = created);
  await db
    .update(contactPartners)
    .set({ userId: admin.id, email: null })
    .where(eq(contactPartners.id, partnerId));
  const account = async (
    code: string,
    type: (typeof accountNodes.$inferInsert)["type"],
    subtype: (typeof accountNodes.$inferInsert)["subtype"],
  ): Promise<string> => {
    const [node] = await db
      .insert(accountNodes)
      .values({ companyId, code, name: code, type, subtype })
      .returning({ id: accountNodes.id });
    return node?.id ?? "";
  };
  const receivable = await account(
    "T-AR",
    AccountType.ASSET,
    AccountSubtype.ACCOUNTS_RECEIVABLE,
  );
  clearingId = await account("T-CLEAR", AccountType.ASSET, AccountSubtype.BANK);
  const revenue = await account(
    "T-REV",
    AccountType.REVENUE,
    AccountSubtype.REVENUE_SERVICE,
  );
  await db.insert(accountingPeriods).values({
    companyId,
    name: "Test",
    startDate: new Date(Date.now() - 86_400_000),
    endDate: new Date(Date.now() + 86_400_000),
  });
  const [product] = await db
    .insert(catalogProducts)
    .values({
      companyId,
      ownerUserId: admin.id,
      sku: "TEST-CLOUD",
      name: "Cloud",
      type: ProductType.SERVICE,
      basePrice: 100,
    })
    .returning({ id: catalogProducts.id });
  for (const provider of [WHOP, NOWPAYMENTS]) {
    await db.insert(paymentAccountingOffers).values({
      companyId,
      productId: product?.id ?? "",
      provider,
      merchantId: `test-${companyId}`,
      offerId: "invoices",
      currency: "EUR",
      recognition: "immediate",
      receivableAccountId: receivable,
      clearingAccountId: clearingId,
      considerationAccountId: revenue,
      active: true,
    });
  }
  spyOn(availability, "checkBuyerCheckoutAvailable").mockResolvedValue(null);
  spyOn(WhopProvider.prototype, "createInvoiceCheckout").mockImplementation(
    open("ch"),
  );
  spyOn(
    NOWPaymentsProvider.prototype,
    "createInvoiceCheckout",
  ).mockImplementation(open("np"));
}, TIMEOUT);

afterAll(async () => {
  mock.restore();
  const rows = sessions.length
    ? await db
        .select({ id: paymentTransactions.id })
        .from(paymentTransactions)
        .where(inArray(paymentTransactions.providerSessionId, sessions))
    : [];
  const ids = rows.map((row) => row.id);
  if (ids.length) {
    await db
      .delete(paymentRefunds)
      .where(inArray(paymentRefunds.transactionId, ids));
    await db
      .delete(paymentTransactions)
      .where(inArray(paymentTransactions.id, ids));
  }
  if (events.length) {
    await db
      .delete(paymentWebhooks)
      .where(inArray(paymentWebhooks.providerEventId, events));
  }
  await db
    .delete(paymentAccountingOffers)
    .where(eq(paymentAccountingOffers.companyId, companyId));
  await db
    .delete(paymentInvoices)
    .where(eq(paymentInvoices.companyId, companyId));
  await db
    .delete(catalogProducts)
    .where(eq(catalogProducts.companyId, companyId));
  await db
    .delete(journalEntries)
    .where(eq(journalEntries.companyId, companyId));
  await db
    .delete(accountingPeriods)
    .where(eq(accountingPeriods.companyId, companyId));
  await deleteProjectsCompany(companyId);
}, TIMEOUT);

/** An order in the books: no number yet, two lines, 200 euros. */
async function draft(): Promise<string> {
  const [invoice] = await db
    .insert(paymentInvoices)
    .values({
      userId: admin.id,
      companyId,
      partnerId,
      providerInvoiceId: `order-${crypto.randomUUID()}`,
      amount: "200.00",
      currency: "EUR",
      status: InvoiceStatus.DRAFT,
    })
    .returning({ id: paymentInvoices.id });
  const invoiceId = invoice?.id ?? "";
  await db.insert(paymentInvoiceLines).values(
    [150, 50].map((price, sortOrder) => ({
      invoiceId,
      description: `Line ${price}`,
      quantity: 1,
      unitPrice: price,
      taxRate: 0,
      taxAmount: 0,
      lineTotal: price,
      sortOrder,
    })),
  );
  return invoiceId;
}

async function checkout(
  invoiceId: string,
  provider: typeof WHOP | typeof NOWPAYMENTS,
): Promise<string> {
  const prepared = await prepareInvoiceCheckout(
    invoiceId,
    logger,
    defaultLocale,
    { provider, returnUrl, acceptDraft: true },
  );
  expect(prepared.success, prepared.message).toBe(true);
  return prepared.success ? prepared.data.sessionId : "";
}

async function send(
  provider: typeof WHOP | typeof NOWPAYMENTS,
  event: WebhookEvent,
): Promise<boolean> {
  events.push(event.id);
  const processed = await PaymentRepository.processVerifiedEvent(
    event,
    "{}",
    defaultLocale,
    logger,
    provider,
  );
  return processed.success;
}

function paid(
  invoiceId: string,
  sessionId: string,
  paymentId: string,
  amount = 20_000,
): WebhookEvent {
  return {
    id: `whop_payment_${paymentId}`,
    type: "checkout.session.completed",
    data: {
      id: sessionId,
      payment_status: "paid",
      payment_intent: paymentId,
      amount_total: amount,
      currency: "eur",
      metadata: {
        type: "erp_invoice",
        erpInvoiceId: invoiceId,
        companyId,
        userId: admin.id,
      },
    },
  };
}

function crypted(
  invoiceId: string,
  sessionId: string,
  paymentId: string,
  status: "partially_paid" | "finished" | "refunded",
  amount: number,
  received: number,
): WebhookEvent {
  return {
    id: `${paymentId}_${status}`,
    type:
      status === "finished"
        ? "checkout.session.completed"
        : status === "refunded"
          ? "charge.refunded"
          : "payment_intent.processing",
    data: {
      id: sessionId,
      checkoutSessionId: sessionId,
      amount_total: amount,
      currency: "eur",
      customer: admin.id,
      metadata: {
        type: "erp_invoice",
        erpInvoiceId: invoiceId,
        companyId,
        userId: admin.id,
        paymentId,
        invoiceId: sessionId,
        paymentStatus: status,
        payCurrency: "usdc",
        payAmount: String(amount / 100),
        actuallyPaid: String(received / 100),
        outcomeAmount: String(received / 100),
      },
    },
  };
}

async function read(invoiceId: string) {
  const [invoice] = await db
    .select()
    .from(paymentInvoices)
    .where(eq(paymentInvoices.id, invoiceId));
  return invoice;
}

async function entries(
  invoiceId: string,
  sourceType: (typeof journalEntries.$inferSelect)["sourceType"],
): Promise<number> {
  return (
    await db
      .select({ id: journalEntries.id })
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.sourceId, invoiceId),
          eq(journalEntries.sourceType, sourceType),
        ),
      )
  ).length;
}

async function transaction(sessionId: string) {
  const [row] = await db
    .select()
    .from(paymentTransactions)
    .where(eq(paymentTransactions.providerSessionId, sessionId));
  return row;
}

describe("online payment of a company invoice", () => {
  it(
    "asks for the amount of the invoice and issues a draft only when it is paid",
    async () => {
      const invoiceId = await draft();
      const sessionId = await checkout(invoiceId, WHOP);
      expect(opened.at(-1)).toMatchObject({
        amountMinor: 20_000,
        currency: "EUR",
        userId: admin.id,
      });
      expect(await read(invoiceId)).toMatchObject({
        status: InvoiceStatus.DRAFT,
        invoiceNumber: null,
        invoiceSequenceNumber: null,
      });

      expect(await send(WHOP, paid(invoiceId, sessionId, "pay_a"))).toBe(true);
      const invoice = await read(invoiceId);
      expect(invoice?.status).toBe(InvoiceStatus.PAID);
      expect(invoice?.invoiceNumber).toMatch(/^INV-\d+$/);
      expect(await entries(invoiceId, JournalSourceType.AR_PAYMENT)).toBe(1);
      const row = await transaction(sessionId);
      expect(row).toMatchObject({
        status: PaymentStatus.SUCCEEDED,
        providerPaymentIntentId: "pay_a",
      });
      // The invoice is the sale: no second one from the payment provider.
      expect(
        await db
          .select()
          .from(paymentAccountingPostings)
          .where(eq(paymentAccountingPostings.transactionId, row?.id ?? "")),
      ).toEqual([]);
    },
    TIMEOUT,
  );

  it(
    "counts a payment once and flags a second one on the same page",
    async () => {
      const invoiceId = await draft();
      const sessionId = await checkout(invoiceId, WHOP);
      const first = paid(invoiceId, sessionId, "pay_b1");
      expect(await send(WHOP, first)).toBe(true);
      expect(await send(WHOP, first)).toBe(true);
      expect(await entries(invoiceId, JournalSourceType.AR_PAYMENT)).toBe(1);
      expect(await send(WHOP, paid(invoiceId, sessionId, "pay_b2"))).toBe(true);
      expect(await entries(invoiceId, JournalSourceType.AR_PAYMENT)).toBe(1);
      expect((await read(invoiceId))?.metadata).toMatchObject({
        paymentConflict: { paymentId: "pay_b2", paidCents: 20_000 },
      });
    },
    TIMEOUT,
  );

  it(
    "does not issue or settle for another amount or currency",
    async () => {
      const invoiceId = await draft();
      const sessionId = await checkout(invoiceId, WHOP);
      await send(WHOP, paid(invoiceId, sessionId, "pay_c1", 100));
      const wrong = paid(invoiceId, sessionId, "pay_c2");
      await send(WHOP, { ...wrong, data: { ...wrong.data, currency: "usd" } });
      expect(await read(invoiceId)).toMatchObject({
        status: InvoiceStatus.DRAFT,
        invoiceNumber: null,
      });
      expect(await entries(invoiceId, JournalSourceType.AR_PAYMENT)).toBe(0);
    },
    TIMEOUT,
  );

  it(
    "books a part payment in crypto and asks only for the rest",
    async () => {
      const invoiceId = await draft();
      const sessionId = await checkout(invoiceId, NOWPAYMENTS);
      const part = crypted(
        invoiceId,
        sessionId,
        "9001",
        "partially_paid",
        20_000,
        5_000,
      );
      expect(await send(NOWPAYMENTS, part)).toBe(true);
      expect(
        await settleNowPaymentsPartialCredit(part, defaultLocale, logger),
      ).toBe("credited");
      expect(
        await settleNowPaymentsPartialCredit(part, defaultLocale, logger),
      ).toBe("unchanged");
      expect(await read(invoiceId)).toMatchObject({
        status: InvoiceStatus.OPEN,
        invoiceUrl: null,
      });

      const rest = await checkout(invoiceId, NOWPAYMENTS);
      expect(rest).not.toBe(sessionId);
      expect(opened.at(-1)?.amountMinor).toBe(15_000);
      expect(
        await send(
          NOWPAYMENTS,
          crypted(invoiceId, rest, "9002", "finished", 15_000, 15_000),
        ),
      ).toBe(true);
      expect((await read(invoiceId))?.status).toBe(InvoiceStatus.PAID);
      expect(await entries(invoiceId, JournalSourceType.AR_PAYMENT)).toBe(2);
    },
    TIMEOUT,
  );

  it(
    "books only the difference when the same crypto payment is topped up",
    async () => {
      const invoiceId = await draft();
      const sessionId = await checkout(invoiceId, NOWPAYMENTS);
      const part = crypted(
        invoiceId,
        sessionId,
        "9101",
        "partially_paid",
        20_000,
        5_000,
      );
      await send(NOWPAYMENTS, part);
      await settleNowPaymentsPartialCredit(part, defaultLocale, logger);
      await send(
        NOWPAYMENTS,
        crypted(invoiceId, sessionId, "9101", "finished", 20_000, 20_000),
      );
      expect((await read(invoiceId))?.status).toBe(InvoiceStatus.PAID);
      expect(await entries(invoiceId, JournalSourceType.AR_PAYMENT)).toBe(2);
    },
    TIMEOUT,
  );

  it(
    "books a refund with a credit note for the refunded amount",
    async () => {
      const invoiceId = await draft();
      const sessionId = await checkout(invoiceId, WHOP);
      await send(WHOP, paid(invoiceId, sessionId, "pay_d"));
      const refund = (id: string, amount: number, total: number) => ({
        id: `whop_${id}`,
        type: "charge.refunded",
        data: {
          id,
          payment_intent: "pay_d",
          amount: 20_000,
          amount_refunded: total,
          currency: "eur",
          refund: { amountMinor: amount, currency: "eur" },
        },
      });
      expect(await send(WHOP, refund("rf_1", 5_000, 5_000))).toBe(true);
      expect(await send(WHOP, refund("rf_1", 5_000, 5_000))).toBe(true);
      expect(await send(WHOP, refund("rf_2", 15_000, 20_000))).toBe(true);
      expect(await entries(invoiceId, JournalSourceType.AR_REFUND)).toBe(2);
      const notes = (
        await db
          .select({
            amount: paymentInvoices.amount,
            metadata: paymentInvoices.metadata,
          })
          .from(paymentInvoices)
          .where(eq(paymentInvoices.companyId, companyId))
      ).filter(
        ({ metadata }) =>
          typeof metadata === "object" &&
          metadata !== null &&
          "originalInvoiceId" in metadata &&
          metadata.originalInvoiceId === invoiceId,
      );
      expect(notes.map((note) => Number(note.amount)).toSorted()).toEqual([
        -150, -50,
      ]);
    },
    TIMEOUT,
  );

  it(
    "refuses a company without an offer of the provider",
    async () => {
      const invoiceId = await draft();
      const mine = and(
        eq(paymentAccountingOffers.companyId, companyId),
        eq(paymentAccountingOffers.provider, WHOP),
      );
      await db
        .update(paymentAccountingOffers)
        .set({ active: false })
        .where(mine);
      const refused = await prepareInvoiceCheckout(
        invoiceId,
        logger,
        defaultLocale,
        { provider: WHOP, returnUrl, acceptDraft: true },
      );
      await db
        .update(paymentAccountingOffers)
        .set({ active: true })
        .where(mine);
      expect(refused.success).toBe(false);
    },
    TIMEOUT,
  );
});
