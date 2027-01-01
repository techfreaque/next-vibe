import { mkdir, rmdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, mock, spyOn, test } from "bun:test";
import { eq } from "drizzle-orm";
import {
  cacheDir,
  fetchProviderForRequest,
  fileStem,
  FIXTURE_REPLAY_HEADER,
  resolveInstanceName,
} from "next-vibe/agent/ai-stream/testing/fetch-cache";
import { seedFixtureThread } from "next-vibe/agent/ai-stream/testing/fixture-seed";
import { fixtures } from "next-vibe/agent/ai-stream/testing/fixtures.db";
import { FIXTURE_SCOPE_HEADER } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import Stripe from "stripe";

import { whopCheckoutConfigurationSchema, whopRequest } from "./whop/api";
import * as whopConfig from "./whop/config";

test("Stripe and Whop checkout creation replay through the scoped provider transport", async () => {
  const prefix = `payment-transport-${crypto.randomUUID()}`;
  const scope = `e2e:${prefix}`;
  const replayMode = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  const recordMode = process.env["VIBE_TEST_ALLOW_PAID"];
  const externalMode = process.env["VIBE_E2E_BLOCK_EXTERNAL"];
  process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
  delete process.env["VIBE_TEST_ALLOW_PAID"];
  process.env["VIBE_E2E_BLOCK_EXTERNAL"] = "1";
  await mock.module("next-vibe/ui/lib/headers", () => ({
    headers: (): Promise<Headers> =>
      Promise.resolve(new Headers({ [FIXTURE_SCOPE_HEADER]: scope })),
  }));
  const dir = cacheDir(prefix);
  const files: string[] = [];

  const stripeUrl = "https://api.stripe.com/v1/customers/cus_e2e_payment";
  const stripeSessionUrl = "https://api.stripe.com/v1/checkout/sessions";
  const stripeCheckout = {
    id: "cs_test_e2e_payment",
    object: "checkout.session",
    url: "https://checkout.stripe.com/c/pay/cs_test_e2e_payment",
  };
  const whopBase = "https://sandbox-api.whop.com/api/v1";
  const whopPath = "/checkout_configurations";
  const whopCheckout = {
    id: "ch_e2e_payment",
    purchase_url: "https://sandbox.whop.com/checkout/ch_e2e_payment",
  };
  const credentials = spyOn(whopConfig, "getWhopCredentials").mockReturnValue({
    environment: "sandbox",
    baseUrl: whopBase,
    apiKey: "whop_test_fixture",
    webhookSecret: undefined,
    accountId: "biz_fixture",
  });
  const nowPaymentsUrl = "https://api.nowpayments.io/v1/invoice";

  let directoryCreated = false;
  try {
    await seedFixtureThread(scope, prefix, false);
    await mkdir(dir, { recursive: true });
    directoryCreated = true;
    const instance = await resolveInstanceName();
    const responses = [
      {
        stem: "stripe-com-customers",
        url: stripeUrl,
        body: { id: "cus_e2e_payment", object: "customer" },
      },
      {
        stem: "stripe-com-checkout-sessions",
        url: stripeSessionUrl,
        body: stripeCheckout,
      },
      {
        stem: "whop-com",
        url: whopBase + whopPath,
        body: whopCheckout,
      },
      {
        stem: "nowpayments-io-invoice",
        url: nowPaymentsUrl,
        body: { id: "invoice_e2e_payment" },
      },
    ];
    for (const [index, response] of responses.entries()) {
      const file = join(
        dir,
        `${fileStem(instance, response.stem, index + 1)}-res.json`,
      );
      files.push(file);
      await writeFile(
        file,
        JSON.stringify({
          type: "json",
          status: 200,
          url: response.url,
          headers: { "content-type": "application/json" },
          body: response.body,
        }),
      );
    }

    const stripe = new Stripe("sk_test_e2e_payment", {
      httpClient: Stripe.createFetchHttpClient(fetchProviderForRequest),
    });
    const customer = await stripe.customers.retrieve("cus_e2e_payment");
    expect(customer.id).toBe("cus_e2e_payment");

    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      mode: "subscription",
      line_items: [{ price: "price_fixture", quantity: 1 }],
      success_url: "http://localhost/checkout/success",
    });
    expect(session).toMatchObject(stripeCheckout);

    const request = {
      method: "POST",
      path: whopPath,
      schema: whopCheckoutConfigurationSchema,
      body: { account_id: "biz_fixture", variant_id: "plan_fixture" },
    } satisfies Parameters<typeof whopRequest>[0];
    expect(await whopRequest(request)).toEqual({
      ok: true,
      data: whopCheckout,
    });

    const response = await fetchProviderForRequest(nowPaymentsUrl, {
      method: "POST",
    });
    expect(response.headers.has(FIXTURE_REPLAY_HEADER)).toBe(true);
    const nowPaymentsMiss = await fetchProviderForRequest(nowPaymentsUrl, {
      method: "POST",
    }).catch((error: Error) => error.message);
    expect(nowPaymentsMiss).toContain("cache miss");
    const whopMiss = await whopRequest(request);
    expect(whopMiss).toMatchObject({ ok: false, status: 0 });
    expect(whopMiss.ok ? undefined : whopMiss.message).toContain("cache miss");
    const loopbackMiss = await fetchProviderForRequest(
      "http://localhost/invoice",
      { method: "POST" },
    ).catch((error: Error) => error.message);
    expect(loopbackMiss).toContain("requires a recording");
  } finally {
    credentials.mockRestore();
    mock.restore();
    if (replayMode === undefined) {
      delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
    } else {
      process.env["VIBE_FIXTURE_REPLAY_ONLY"] = replayMode;
    }
    if (recordMode === undefined) {
      delete process.env["VIBE_TEST_ALLOW_PAID"];
    } else {
      process.env["VIBE_TEST_ALLOW_PAID"] = recordMode;
    }
    if (externalMode === undefined) {
      delete process.env["VIBE_E2E_BLOCK_EXTERNAL"];
    } else {
      process.env["VIBE_E2E_BLOCK_EXTERNAL"] = externalMode;
    }
    await db.delete(fixtures).where(eq(fixtures.threadId, scope));
    await Promise.all(files.map((file) => unlink(file)));
    if (directoryCreated) {
      await rmdir(dir);
    }
  }
});

test("an explicit test fetch bypasses strict provider replay", async () => {
  const replayMode = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
  const url = "https://api.whop.com/api/v1/checkout_configurations";
  const init = { method: "POST" };
  const standIn = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({ id: "stub_checkout" }),
  );
  try {
    const response = await fetchProviderForRequest(url, init);
    expect(await response.json()).toEqual({ id: "stub_checkout" });
    expect(standIn).toHaveBeenCalledWith(url, init);
  } finally {
    standIn.mockRestore();
    if (replayMode === undefined) {
      delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
    } else {
      process.env["VIBE_FIXTURE_REPLAY_ONLY"] = replayMode;
    }
  }
});
