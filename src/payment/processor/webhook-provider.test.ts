import { PGlite } from "@electric-sql/pglite";
import { expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { PaymentProvider } from "../enum";
import { ProcessorView } from "./enum";
import { scopedTranslation } from "./i18n";

it("identifies Whop webhook references and filters them without exposing payloads", async () => {
  const pg = new PGlite();
  mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  try {
    await pg.exec(`
      CREATE TABLE payment_webhooks (
        id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
        provider_event_id text,
        event_type text,
        processed boolean,
        created_at timestamp DEFAULT now(),
        processed_at timestamp,
        data jsonb
      );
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
