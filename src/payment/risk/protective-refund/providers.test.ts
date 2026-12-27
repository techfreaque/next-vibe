import { expect, spyOn, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import Stripe from "stripe";

import { CheckoutMode, PaymentProvider } from "../../enum";
import { StripeProvider } from "../../providers/stripe/repository";
import * as whopConfig from "../../providers/whop/config";
import { WHOP_PAYMENT_REFUND_FALLBACK_PREFIX } from "../../refund/record";
import {
  inspectWhopRefunds,
  isWhopActiveDispute,
  isWhopInsufficientBalance,
  protectiveRefundProvider,
} from "./providers";

const date = "2026-12-10T10:20:00.000Z";

test("Stripe refunds the remaining captured charge with the stable request key and reads GBP on the charge ledger", async () => {
  const requests: {
    method: string;
    path: string;
    key?: string | number | string[];
    body: URLSearchParams;
  }[] = [];
  let settled = false;
  const stripe = new Stripe("sk_test_protective_refund_fixture", {
    httpClient: {
      getClientName: (): string => "protective-refund-fixture",
      async makeRequest(...[, , path, method, headers, body]): Promise<Stripe.HttpClientResponse> {
        requests.push({
          method,
          path,
          key: headers["Idempotency-Key"],
          body: new URLSearchParams(body),
        });
        if (method === "POST") {
          settled = true;
        }
        const response = path.startsWith("/v1/payment_intents/")
          ? { id: "pi_fixture", latest_charge: "ch_fixture" }
          : path.startsWith("/v1/charges/")
            ? {
                id: "ch_fixture",
                paid: true,
                captured: true,
                amount: 2000,
                amount_captured: 1020,
                amount_refunded: settled ? 1020 : 0,
                currency: "gbp",
              }
            : method === "POST"
              ? { id: "re_fixture", status: "succeeded" }
              : {
                  object: "list",
                  data: settled
                    ? [
                        {
                          id: "re_fixture",
                          status: "succeeded",
                          currency: "gbp",
                          amount: 1020,
                          created: Date.parse(date) / 1000,
                        },
                      ]
                    : [],
                  has_more: false,
                  url: "/v1/refunds",
                };
        return {
          getStatusCode: (): number => 200,
          getHeaders: (): Record<string, string> => ({}),
          getRawResponse: (): typeof response => response,
          toJSON: async (): Promise<typeof response> => response,
          toStream: (): null => null,
        };
      },
    },
  });
  const spy = spyOn(StripeProvider, "getStripe").mockReturnValue(stripe);
  try {
    const payment = {
      id: "fixture",
      provider: PaymentProvider.STRIPE,
      providerPaymentIntentId: "pi_fixture",
      providerSessionId: null,
      providerInvoiceId: null,
      mode: CheckoutMode.PAYMENT,
      metadata: null,
    };
    const before = await protectiveRefundProvider.inspectPayment(payment);
    expect(before).toMatchObject({
      state: "ready",
      payment: { providerPaymentId: "ch_fixture" },
    });
    if (before.state !== "ready") {
      return;
    }
    expect(
      await protectiveRefundProvider.refund(
        before.payment,
        "protective-fixture",
      ),
    ).toBe("submitted");
    const request = requests.find(({ method }) => method === "POST");
    expect(request).toMatchObject({
      path: "/v1/refunds",
      key: "protective-fixture",
    });
    expect(request?.body.get("charge")).toBe("ch_fixture");
    expect(request?.body.has("amount")).toBe(false);
    expect(
      await protectiveRefundProvider.inspectPayment(payment),
    ).toMatchObject({
      state: "confirmed",
      refund: {
        amountMinor: 1020,
        currency: "GBP",
        receipts: [{ refundId: "ch_fixture", refundedAt: date }],
      },
    });
  } finally {
    spy.mockRestore();
  }
});

test("Stripe refunds a charge under inquiry only while every dispute still allows it", async () => {
  let refundable = [true];
  const stripe = new Stripe("sk_test_protective_refund_fixture", {
    httpClient: {
      getClientName: (): string => "protective-refund-fixture",
      async makeRequest(...[, , path]): Promise<Stripe.HttpClientResponse> {
        const response = path.startsWith("/v1/payment_intents/")
          ? { id: "pi_fixture", latest_charge: "ch_fixture" }
          : path.startsWith("/v1/charges/")
            ? {
                id: "ch_fixture",
                paid: true,
                captured: true,
                disputed: true,
                amount: 2000,
                amount_captured: 2000,
                amount_refunded: 0,
                currency: "usd",
              }
            : {
                object: "list",
                data: path.startsWith("/v1/disputes")
                  ? refundable.map((allowed, index) => ({
                      id: `dp_${index}`,
                      is_charge_refundable: allowed,
                    }))
                  : [],
                has_more: false,
                url: path,
              };
        return {
          getStatusCode: (): number => 200,
          getHeaders: (): Record<string, string> => ({}),
          getRawResponse: (): typeof response => response,
          toJSON: async (): Promise<typeof response> => response,
          toStream: (): null => null,
        };
      },
    },
  });
  const spy = spyOn(StripeProvider, "getStripe").mockReturnValue(stripe);
  const inspect = async (): Promise<string> =>
    (
      await protectiveRefundProvider.inspectPayment({
        id: "fixture",
        provider: PaymentProvider.STRIPE,
        providerPaymentIntentId: "pi_fixture",
        providerSessionId: null,
        providerInvoiceId: null,
        mode: CheckoutMode.PAYMENT,
        metadata: null,
      })
    ).state;
  try {
    expect(await inspect()).toBe("ready");
    for (const states of [[false], [true, false], []]) {
      refundable = states;
      expect(await inspect()).toBe("unsupported");
    }
  } finally {
    spy.mockRestore();
  }
});

test("Whop issues a full refund by payment ID and reconciles the actual refund ID and presentment", async () => {
  let refunded = false;
  const credentials = spyOn(whopConfig, "getWhopCredentials").mockReturnValue({
    environment: "sandbox",
    baseUrl: "https://whop.example.test/api/v1",
    accountId: "biz_fixture",
    apiKey: "fixture",
    webhookSecret: undefined,
  });
  const paymentResult = {
    id: "pay_fixture",
    account_id: "biz_fixture",
    status: "paid",
    total: { amount: "12.30", currency: "USD" },
    presentment_total: { amount: "10.20", currency: "GBP" },
  };
  const mockFetch: typeof fetch = Object.assign(
    async (input: string | Request | URL, init?: RequestInit): Promise<Response> => {
      const url = new URL(input instanceof Request ? input.url : input);
      if (
        url.pathname === "/api/v1/payments/pay_fixture/refund" &&
        init?.method === "POST"
      ) {
        expect(new Headers(init.headers).get("Idempotency-Key")).toBe(
          "protective-whop-fixture",
        );
        expect(init.body).toBe(
          JSON.stringify({
            metadata: { protective_refund_id: "protective-whop-fixture" },
          }),
        );
        refunded = true;
        return Response.json(paymentResult);
      }
      if (url.pathname === "/api/v1/refunds") {
        expect(url.searchParams.get("payment_id")).toBe("pay_fixture");
        return Response.json({
          data: refunded
            ? [
                {
                  id: "rf_fixture",
                  payment_id: "pay_fixture",
                  status: "succeeded",
                  amount: { amount: "12.15", currency: "USD" },
                  original_amount: { amount: "10.20", currency: "GBP" },
                  provider_created_at: date,
                },
              ]
            : [],
        });
      }
      if (url.pathname === "/api/v1/payments/pay_fixture") {
        return Response.json(paymentResult);
      }
      return new Response(null, { status: 404 });
    },
    { preconnect: fetch.preconnect },
  );
  const request = spyOn(globalThis, "fetch").mockImplementation(mockFetch);
  try {
    const payment = {
      id: "fixture",
      provider: PaymentProvider.WHOP,
      providerPaymentIntentId: "pay_fixture",
      providerSessionId: null,
      providerInvoiceId: null,
      mode: CheckoutMode.PAYMENT,
      metadata: null,
    };
    const before = await protectiveRefundProvider.inspectPayment(payment);
    expect(before).toMatchObject({ state: "ready" });
    if (before.state !== "ready") {
      return;
    }
    expect(
      await protectiveRefundProvider.refund(
        before.payment,
        "protective-whop-fixture",
      ),
    ).toBe("submitted");
    expect(
      await protectiveRefundProvider.inspectPayment(payment),
    ).toMatchObject({
      state: "confirmed",
      refund: {
        amountMinor: 1020,
        currency: "GBP",
        receipts: [
          {
            refundId: "rf_fixture",
            amountMinor: 1215,
            currency: "USD",
            refundedAt: date,
          },
        ],
      },
    });
  } finally {
    request.mockRestore();
    credentials.mockRestore();
  }
});

test("Whop confirms EUR-settled / USD-charged payments (positive or negative refund amounts, FX drift) and rejects partial refunds", () => {
  const eur = (amount: string): { amount: string; currency: string; decimals: number } => ({
    amount,
    currency: "eur",
    decimals: 2,
  });
  const usd = (amount: string): { amount: string; currency: string; decimals: number } => ({
    amount,
    currency: "usd",
    decimals: 2,
  });
  // Recorded Whop shape: $20 USD buyer charge settled in EUR without presentment_refunded_amount.
  const refundedPayment = {
    id: "pay_eur_usd_fixture",
    account_id: "biz_fixture",
    status: "paid",
    substatus: "refunded",
    refundable: false,
    currency: "eur",
    total: eur("18.58"),
    refunded_amount: eur("18.58"),
    amount_charged: usd("20.00"),
    paid_at: "2026-12-10T10:15:00.000Z",
    refunded_at: date,
    updated_at: date,
  };

  // Positive EUR refund receipt without presentment_amount/original_amount.
  expect(
    inspectWhopRefunds(refundedPayment, [
      {
        id: "rf_eur_positive",
        payment_id: "pay_eur_usd_fixture",
        status: "succeeded",
        amount: eur("18.58"),
        created_at: date,
      },
    ]),
  ).toMatchObject({
    state: "confirmed",
    refund: {
      amountMinor: 2000,
      currency: "USD",
      receipts: [
        {
          refundId: "rf_eur_positive",
          amountMinor: 1858,
          currency: "EUR",
          refundedAt: date,
        },
      ],
    },
  });

  // Negative EUR refund receipt (Whop API v1 can return negative refund amounts) and FX drift.
  expect(
    inspectWhopRefunds(
      { ...refundedPayment, total: eur("18.47"), refunded_amount: eur("18.58") },
      [
        {
          id: "rf_eur_negative",
          payment_id: "pay_eur_usd_fixture",
          status: "succeeded",
          amount: eur("-18.58"),
          provider_created_at: date,
        },
      ],
    ),
  ).toMatchObject({
    state: "confirmed",
    refund: {
      amountMinor: 2000,
      currency: "USD",
      receipts: [
        {
          refundId: "rf_eur_negative",
          amountMinor: 1858,
          currency: "EUR",
          refundedAt: date,
        },
      ],
    },
  });

  // Partial refund must NOT be treated as a full confirmed refund:
  // refundable=true stays ready for the remainder, refundable=false is ambiguous.
  expect(
    inspectWhopRefunds(
      {
        ...refundedPayment,
        substatus: "partially_refunded",
        refundable: true,
        refunded_amount: eur("5.00"),
      },
      [
        {
          id: "rf_eur_partial",
          payment_id: "pay_eur_usd_fixture",
          status: "succeeded",
          amount: eur("5.00"),
          created_at: date,
        },
      ],
    ),
  ).toMatchObject({ state: "ready" });
  expect(
    inspectWhopRefunds(
      {
        ...refundedPayment,
        substatus: "partially_refunded",
        refundable: false,
        refunded_amount: eur("5.00"),
      },
      [
        {
          id: "rf_eur_partial",
          payment_id: "pay_eur_usd_fixture",
          status: "succeeded",
          amount: eur("5.00"),
          created_at: date,
        },
      ],
    ),
  ).toMatchObject({ state: "ambiguous" });
});

test("Whop falls back to GET /payments/{id} when GET /refunds is empty or errors after a full refund, and logs diagnostics on non-ok outcomes", async () => {
  const credentials = spyOn(whopConfig, "getWhopCredentials").mockReturnValue({
    environment: "sandbox",
    baseUrl: "https://whop.example.test/api/v1",
    accountId: "biz_fixture",
    apiKey: "fixture",
    webhookSecret: undefined,
  });
  let refundsMode: "empty" | "error" = "empty";
  const capturedAccountIds: (string | null)[] = [];
  const refundedPayment = {
    id: "pay_fallback_fixture",
    account_id: "biz_fixture",
    status: "paid",
    substatus: "refunded",
    refundable: false,
    currency: "eur",
    total: { amount: "7.43", currency: "eur", decimals: 2 },
    refunded_amount: { amount: "7.43", currency: "eur", decimals: 2 },
    amount_charged: { amount: "8.00", currency: "usd", decimals: 2 },
    paid_at: "2026-12-10T10:15:00.000Z",
    refunded_at: date,
    updated_at: date,
  };
  const mockFetch: typeof fetch = Object.assign(
    async (
      input: string | Request | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      const url = new URL(input instanceof Request ? input.url : input);
      if (url.pathname === "/api/v1/payments/pay_fallback_fixture") {
        return Response.json(refundedPayment);
      }
      if (url.pathname === "/api/v1/refunds") {
        capturedAccountIds.push(url.searchParams.get("account_id"));
        return refundsMode === "empty"
          ? Response.json({ data: [], page_info: { has_next_page: false } })
          : new Response(JSON.stringify({ error: "upstream unavailable" }), {
              status: 502,
              headers: { "x-request-id": "req_502_fixture" },
            });
      }
      if (
        url.pathname === "/api/v1/payments/pay_error_fixture/refund" &&
        init?.method === "POST"
      ) {
        return new Response(JSON.stringify({ error: "gateway timeout" }), {
          status: 504,
          headers: { "x-request-id": "req_504_fixture" },
        });
      }
      if (
        url.pathname === "/api/v1/payments/pay_balance_fixture/refund" &&
        init?.method === "POST"
      ) {
        return new Response(
          JSON.stringify({
            error: {
              type: "bad_request",
              message:
                "You don't have enough funds available in your account to refund this amount",
              code: "not_enough_balance",
            },
          }),
          { status: 400, headers: { "x-request-id": "req_400_fixture" } },
        );
      }
      return new Response(null, { status: 404 });
    },
    { preconnect: fetch.preconnect },
  );
  const request = spyOn(globalThis, "fetch").mockImplementation(mockFetch);
  const logger = createEndpointLogger(false, defaultLocale);
  const warnSpy = spyOn(logger, "warn");
  try {
    const payment = {
      id: "fallback-fixture",
      provider: PaymentProvider.WHOP,
      providerPaymentIntentId: "pay_fallback_fixture",
      providerSessionId: null,
      providerInvoiceId: null,
      mode: CheckoutMode.SUBSCRIPTION,
      metadata: null,
    };
    const emptyResult = await protectiveRefundProvider.inspectPayment(
      payment,
      logger,
    );
    expect(capturedAccountIds).toEqual(["biz_fixture"]);
    expect(emptyResult).toMatchObject({
      state: "confirmed",
      refund: {
        amountMinor: 800,
        currency: "USD",
        receipts: [
          {
            refundId: `${WHOP_PAYMENT_REFUND_FALLBACK_PREFIX}pay_fallback_fixture`,
            amountMinor: 743,
            currency: "EUR",
            refundedAt: date,
          },
        ],
      },
    });

    refundsMode = "error";
    const errorFallbackResult = await protectiveRefundProvider.inspectPayment(
      payment,
      logger,
    );
    expect(errorFallbackResult).toMatchObject({
      state: "confirmed",
      refund: { amountMinor: 800, currency: "USD" },
    });
    expect(warnSpy).toHaveBeenCalledWith(
      "Protective refund Whop refunds list failed",
      expect.objectContaining({
        providerPaymentId: "pay_fallback_fixture",
        status: 502,
        remoteRequestId: "req_502_fixture",
      }),
    );

    const mutationOutcome = await protectiveRefundProvider.refund(
      {
        provider: PaymentProvider.WHOP,
        providerPaymentId: "pay_error_fixture",
      },
      "protective-error-key",
      logger,
    );
    expect(mutationOutcome).toBe("ambiguous");
    expect(warnSpy).toHaveBeenCalledWith(
      "Protective refund Whop mutation non-ok",
      expect.objectContaining({
        providerPaymentId: "pay_error_fixture",
        status: 504,
        outcome: "ambiguous",
        remoteRequestId: "req_504_fixture",
      }),
    );

    // not_enough_balance: the engine logs it once with the case; no second
    // provider-level warning per retry.
    warnSpy.mockClear();
    const balanceOutcome = await protectiveRefundProvider.refund(
      {
        provider: PaymentProvider.WHOP,
        providerPaymentId: "pay_balance_fixture",
      },
      "protective-balance-key",
      logger,
    );
    expect(balanceOutcome).toBe("insufficient_balance");
    expect(warnSpy).not.toHaveBeenCalled();
  } finally {
    warnSpy.mockRestore();
    request.mockRestore();
    credentials.mockRestore();
  }
});

test("Whop not_enough_balance is a resumable refusal, other 400s stay definitive", () => {
  expect(
    isWhopInsufficientBalance(
      400,
      '{"error":{"type":"not_enough_balance","message":"You don\'t have enough funds available in your account to refund this amount"}}',
    ),
  ).toBe(true);
  expect(
    isWhopInsufficientBalance(
      400,
      "You don't have enough funds available in your account to refund this amount",
    ),
  ).toBe(true);
  expect(isWhopInsufficientBalance(400, '{"error":"already refunded"}')).toBe(
    false,
  );
  expect(isWhopInsufficientBalance(502, "not_enough_balance")).toBe(false);
});

test("Whop active dispute is detected in both inspection and refund refusal", () => {
  expect(
    isWhopActiveDispute(
      400,
      '{"error":{"type":"bad_request","message":"This payment cannot be refunded because it already has an active dispute."}}',
    ),
  ).toBe(true);
  expect(isWhopActiveDispute(400, '{"error":"already refunded"}')).toBe(false);
  expect(
    isWhopActiveDispute(500, "already has an active dispute"),
  ).toBe(false);

  const alerted = inspectWhopRefunds(
    {
      id: "pay_dispute_alert",
      status: "paid",
      substatus: "succeeded",
      refundable: true,
      currency: "usd",
      total: 20,
      dispute_alerted_at: "2026-12-23T17:00:00.000Z",
    },
    [],
  );
  expect(alerted).toMatchObject({
    state: "unsupported",
    diagnostic: { reason: "payment_disputed" },
  });

  // The warning on this payment is why we refund it: nobody else does.
  const warned = {
    id: "pay_warned",
    status: "paid",
    refundable: true,
    currency: "usd",
    total: 20,
    dispute_alerted_at: "2026-12-23T17:00:00.000Z",
  };
  // Refunding also closes an open Resolution Center case at Whop.
  for (const substatus of [
    "open_resolution",
    "resolution_needs_response",
    "resolution_under_review",
  ]) {
    expect(
      inspectWhopRefunds(
        { ...warned, dispute_alerted_at: null, substatus },
        [],
        true,
      ).state,
    ).toBe("ready");
  }
  for (const substatus of ["succeeded", "dispute_warning_needs_response"]) {
    const payment = { ...warned, substatus };
    expect(inspectWhopRefunds(payment, []).state).toBe("unsupported");
    expect(inspectWhopRefunds(payment, [], true).state).toBe("ready");
  }
  // A chargeback, or a refund already on its way, is never refunded again.
  for (const substatus of [
    "dispute_needs_response",
    "dispute_under_review",
    "dispute_lost",
    "open_dispute",
    "auto_refunded",
  ]) {
    expect(
      inspectWhopRefunds({ ...warned, substatus }, [], true).state,
    ).not.toBe("ready");
  }
  expect(
    inspectWhopRefunds(
      { ...warned, substatus: "succeeded" },
      [{ id: "rf_pending", status: "pending", amount: 20, currency: "usd" }],
      true,
    ).state,
  ).toBe("ambiguous");

  const disputedSubstatus = inspectWhopRefunds(
    {
      id: "pay_dispute_substatus",
      status: "paid",
      substatus: "disputed",
      refundable: true,
      currency: "usd",
      total: 20,
    },
    [],
  );
  expect(disputedSubstatus).toMatchObject({
    state: "unsupported",
    diagnostic: { reason: "payment_disputed" },
  });
});
