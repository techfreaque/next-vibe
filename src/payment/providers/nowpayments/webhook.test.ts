import { createHmac } from "node:crypto";

import { expect, it, mock } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

const ipnSecret = "test-ipn-secret";
void mock.module("../../env", () => ({
  paymentEnv: {
    NOWPAYMENTS_API_KEY: "test-api-key",
    NOWPAYMENTS_API_URL: "https://example.test",
    NOWPAYMENTS_IPN_SECRET: ipnSecret,
  },
}));
void mock.module("next-vibe/database", () => ({
  db: {
    select: mock().mockReturnValue({
      from: mock().mockReturnValue({
        where: mock().mockReturnValue({ limit: mock().mockResolvedValue([]) }),
      }),
    }),
  },
}));

const locale = "en-GLOBAL";
const logger = createEndpointLogger(false, locale);

it("reports the rejected signature shape without recording the signature or payload", async () => {
  const { NOWPaymentsProvider } = await import("./repository");
  const error = mock(logger.error).mockImplementation(() => undefined);
  const body = '{"private":"fixture-payload"}';
  const signature = "a".repeat(128);
  const result = await new NOWPaymentsProvider().verifyWebhook(
    body,
    signature,
    { ...logger, error },
    locale,
  );
  expect(result.success).toBe(false);
  expect(error.mock.calls).toEqual([
    [
      "NOWPayments webhook signature verification failed",
      { signatureShape: "sha512-hex", verificationFailure: "signature-mismatch" },
    ],
  ]);
});

it.each([
  { invoiceId: 7654321, sessionId: "7654321" },
  { invoiceId: undefined, sessionId: "1234567" },
])("normalizes numeric NOWPayments session IDs ($sessionId)", async ({
  invoiceId,
  sessionId,
}) => {
  const { NOWPaymentsProvider } = await import("./repository");
  const body = JSON.stringify({
    payment_id: 1234567,
    invoice_id: invoiceId,
    payment_status: "finished",
    order_id: "fixture_order",
    price_currency: "usd",
    price_amount: 5,
    fee: { payoutFee: 0.1, depositFee: 0.2 },
  }, null, 2);
  const canonical = JSON.stringify({
    fee: { depositFee: 0.2, payoutFee: 0.1 },
    invoice_id: invoiceId,
    order_id: "fixture_order",
    payment_id: 1234567,
    payment_status: "finished",
    price_amount: 5,
    price_currency: "usd",
  });
  const signature = createHmac("sha512", ipnSecret).update(canonical).digest("hex");

  const result = await new NOWPaymentsProvider().verifyWebhook(
    body,
    signature,
    logger,
    locale,
  );

  expect(result).toMatchObject({
    success: true,
    data: {
      id: "1234567_finished",
      data: { id: sessionId, metadata: { paymentId: "1234567" } },
    },
  });

  const rawBodySignature = createHmac("sha512", ipnSecret).update(body).digest("hex");
  expect(
    (await new NOWPaymentsProvider().verifyWebhook(body, rawBodySignature, logger, locale)).success,
  ).toBe(false);
});
