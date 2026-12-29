import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import { expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { users } from "next-vibe/identity/user/db";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { paymentTransactions } from "../db";
import { PaymentProvider, PaymentStatus } from "../enum";
import { ProcessorView } from "./enum";
import { scopedTranslation } from "./i18n";

it("identifies Whop webhook references and filters them without exposing payloads", async () => {
  const pg = await createTestDatabase();
  mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  try {
    await pg.exec(`
      INSERT INTO payment_webhooks (provider_event_id, event_type, processed, data) VALUES
        ('whop_payment_pay_example', 'invoice.paid', true, '{"private": true}'),
        ('evt_example', 'invoice.paid', true, '{}'),
        ('unknown_example', 'invoice.paid', false, '{}');
    `);
    const { PaymentProcessorRepository } = await import("./repository");
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const request = { view: ProcessorView.WEBHOOKS, page: 1, limit: 20 };
    const all = await PaymentProcessorRepository.list(request, logger, t);
    expect(all.success && all.data.webhooks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          providerEventId: "whop_payment_pay_example",
          provider: PaymentProvider.WHOP,
        }),
        expect.objectContaining({
          providerEventId: "evt_example",
          provider: PaymentProvider.STRIPE,
        }),
        expect.objectContaining({
          providerEventId: "unknown_example",
          provider: null,
        }),
      ]),
    );

    const filtered = await PaymentProcessorRepository.list(
      { ...request, provider: PaymentProvider.WHOP },
      logger,
      t,
    );
    expect(filtered).toMatchObject({ success: true, data: { total: 1 } });
    expect(filtered.success && filtered.data.webhooks[0]).not.toHaveProperty(
      "data",
    );
  } finally {
    await pg.close();
  }
});

it("returns the transaction evidence only for the matching customer scope", async () => {
  const pg = await createTestDatabase();
  const testDb = drizzle(pg);
  mock.module("next-vibe/database", () => ({ db: testDb }));
  try {
    const customerId = crypto.randomUUID();
    const strangerId = crypto.randomUUID();
    const transactionId = crypto.randomUUID();
    const email = "processor-record@example.test";
    await testDb.insert(users).values([
      {
        id: customerId,
        email,
        publicName: "Processor fixture",
        privateName: "Processor fixture",
        password: "disabled",
        locale: defaultLocale,
      },
      {
        id: strangerId,
        email: "processor-stranger@example.test",
        publicName: "Stranger fixture",
        privateName: "Stranger fixture",
        password: "disabled",
        locale: defaultLocale,
      },
    ]);
    await testDb.insert(paymentTransactions).values({
      id: transactionId,
      userId: customerId,
      amount: "12.34",
      currency: "EUR",
      provider: PaymentProvider.STRIPE,
      status: PaymentStatus.SUCCEEDED,
      providerInvoiceId: "in_processor_fixture",
      providerPaymentIntentId: "pi_processor_fixture",
    });
    const { PaymentProcessorRepository } = await import("./repository");
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const matching = await PaymentProcessorRepository.getTransaction(transactionId, customerId, logger, t);
    expect(matching).toMatchObject({
      success: true,
      data: { id: transactionId, userId: customerId, userEmail: email, amount: 12.34, providerInvoiceId: "in_processor_fixture", refundEligible: true },
    });
    const foreign = await PaymentProcessorRepository.getTransaction(transactionId, strangerId, logger, t);
    expect(foreign).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });
    const missing = await PaymentProcessorRepository.getTransaction(crypto.randomUUID(), customerId, logger, t);
    expect(missing).toEqual(foreign);
  } finally {
    await pg.close();
  }
});
