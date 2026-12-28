import { expect, mock, spyOn, test } from "bun:test";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { eq } from "drizzle-orm";
import {
  cacheDir,
  fileStem,
  fetchProviderForRequest,
  FIXTURE_REPLAY_HEADER,
  resolveInstanceName,
} from "next-vibe/agent/ai-stream/testing/fetch-cache";
import { seedFixtureThread } from "next-vibe/agent/ai-stream/testing/fixture-seed";
import { fixtures } from "next-vibe/agent/ai-stream/testing/fixtures.db";
import { FIXTURE_SCOPE_HEADER } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import Stripe from "stripe";

test("Stripe SDK, Whop and NOWPayments share the scoped fixture transport", async () => {
  const prefix = `payment-transport-${crypto.randomUUID()}`;
  const scope = `e2e:${prefix}`;
  const replayMode = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  const recordMode = process.env["VIBE_TEST_ALLOW_PAID"];
  process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "e2e";
  process.env["VIBE_TEST_ALLOW_PAID"] = "0";
  mock.module("next-vibe/ui/lib/headers", () => ({
    headers: (): Promise<Headers> =>
      Promise.resolve(new Headers({ [FIXTURE_SCOPE_HEADER]: scope })),
  }));
  const dir = cacheDir(prefix);
  const files: string[] = [];

  const stripeUrl = "https://api.stripe.com/v1/customers/cus_e2e_payment";
  const whopUrl = "https://api.whop.com/api/v1/checkout_configurations";
  const nowPaymentsUrl = "https://api.nowpayments.io/v1/invoice";

  try {
    await seedFixtureThread(scope, prefix, false);
    await mkdir(dir, { recursive: true });
    const instance = await resolveInstanceName();
    const responses = [
      {
        stem: "stripe-com-customers",
        url: stripeUrl,
        body: { id: "cus_e2e_payment", object: "customer" },
      },
      {
        stem: "whop-com",
        url: whopUrl,
        body: { id: "ch_e2e_payment" },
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

    for (const url of [whopUrl, nowPaymentsUrl]) {
      const response = await fetchProviderForRequest(url, { method: "POST" });
      expect(response.headers.has(FIXTURE_REPLAY_HEADER)).toBe(true);
    }
    await expect(
      fetchProviderForRequest(nowPaymentsUrl, { method: "POST" }),
    ).rejects.toThrow("cache miss");
    await expect(
      fetchProviderForRequest("http://localhost/invoice", { method: "POST" }),
    ).rejects.toThrow("requires a recording");
  } finally {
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
    await db.delete(fixtures).where(eq(fixtures.threadId, scope));
    await Promise.all(files.map((file) => unlink(file)));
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
