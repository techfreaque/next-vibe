import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";

import { PaymentProvider } from "../enum";
import type { WebhookEvent } from "../providers/types";

const pg = new PGlite();
const db = drizzle(pg);
const error = mock<EndpointLogger["error"]>();
const createEndpointLogger = mock(
  (_debugEnabled: boolean, _locale: CountryLanguage) => ({ error }),
);

mock.module("next-vibe/database", () => ({ db }));
mock.module("next-vibe/logger/server", () => ({ createEndpointLogger }));
mock.module("../env", () => ({
  paymentEnv: { STRIPE_WEBHOOK_SECRET: "fixture-signing-value" },
}));

afterAll(async () => pg.close());

test("Stripe invoice lookup only logs the database rejection", async () => {
  const { captureVerifiedAccountingEvidence } = await import("./capture");
  const delivery: WebhookEvent = {
    id: "evt_CaptureFixture",
    type: "checkout.session.completed",
    data: { id: "cs_live_CaptureFixture" },
  };
  const checkout = {
    id: delivery.id,
    type: delivery.type,
    account: "acct_CaptureFixture",
    livemode: true,
    created: 1_800_000_000,
    data: {
      object: {
        id: delivery.data.id,
        customer: "cus_CaptureFixture",
        invoice: "in_CaptureFixture",
        mode: "subscription",
        payment_status: "paid",
        amount_total: 800,
        currency: "usd",
      },
    },
  };
  const body = JSON.stringify(checkout);
  const lookup = (payload: string) =>
    captureVerifiedAccountingEvidence(
      PaymentProvider.STRIPE,
      payload,
      delivery,
    );

  await pg.exec(`
    CREATE TABLE payment_accounting_evidence (
      id uuid PRIMARY KEY, provider text, merchant_id text, source_kind text,
      external_id text, currency text, gross_minor bigint
    );
  `);
  expect(await lookup(body)).toBeUndefined();
  const evidenceId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO payment_accounting_evidence VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [
      evidenceId,
      PaymentProvider.STRIPE,
      "live:acct_CaptureFixture",
      "sale",
      "in_CaptureFixture",
      "USD",
      800,
    ],
  );
  expect(await lookup(body)).toBe(evidenceId);

  await pg.exec(
    "ALTER TABLE payment_accounting_evidence RENAME TO unavailable_evidence",
  );
  expect(await lookup("{ invalid fixture")).toBeUndefined();
  expect(
    await lookup(JSON.stringify({ ...checkout, type: "customer.updated" })),
  ).toBeUndefined();
  expect(
    await lookup(JSON.stringify({ ...checkout, id: "evt_UnrelatedFixture" })),
  ).toBeUndefined();
  expect(createEndpointLogger).not.toHaveBeenCalled();

  expect(await lookup(body)).toBeUndefined();
  expect(createEndpointLogger).toHaveBeenCalledTimes(1);
  expect(createEndpointLogger).toHaveBeenCalledWith(false, defaultLocale);
  expect(error.mock.calls).toEqual([
    [
      "Stripe invoice accounting evidence lookup failed",
      {
        provider: PaymentProvider.STRIPE,
        databaseCode: "42P01",
        driverFailure: undefined,
      },
    ],
  ]);
});
