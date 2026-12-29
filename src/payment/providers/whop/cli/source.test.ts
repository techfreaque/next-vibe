import { afterEach, describe, expect, it, vi } from "vitest";

import * as config from "../config";
import { mapWhopWebhook, whopEnvelopeSchema } from "../events";
import fixture from "./sandbox.fixture.json";
import {
  ensureListenerWebhook,
  readListenerDeliveries,
  readListenerSnapshots,
  whopListenerEvents,
} from "./source";

const signal = new AbortController().signal;
const account = "biz_fixture";
const since = "2026-12-01T00:00:00Z";
const scope = {
  checkouts: new Map([["ch_fixture_1", "fixture-user"], ["ch_fixture_3", "fixture-user"]]),
  memberships: new Set(["mem_fixture_1"]),
  settledPayments: new Set<string>(),
};
const events = new Set(whopListenerEvents);

function mockSandbox(): void {
  vi.spyOn(config, "getWhopCredentials").mockReturnValue({
    environment: "sandbox",
    apiKey: "sandbox-fixture",
    baseUrl: "https://sandbox-api.whop.com/api/v1",
    accountId: account,
    webhookSecret: "ws_fixture",
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Whop sandbox event sources", () => {
  it("reports the sandbox URL refusal without routing to another receiver", async () => {
    mockSandbox();
    const fetch = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ data: [] }))
      .mockResolvedValueOnce(Response.json({
        error: {
          type: "bad_request",
          message: "This URL cannot be used for webhooks. Use a publicly reachable HTTP(S) endpoint.",
        },
      }, { status: 400 }));
    const result = await ensureListenerWebhook(account, signal);
    expect(result.ok).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls[1]?.[1]?.body).toContain("vibe-whop-listener.invalid");
    for (const event of whopListenerEvents) {
      expect(fetch.mock.calls[1]?.[1]?.body).toContain(event);
    }
  });

  it("reuses an enabled sandbox webhook with all required events", async () => {
    mockSandbox();
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({
      data: [{
        id: "hook_fixture",
        url: "https://sandbox-receiver.example/webhook",
        enabled: true,
        events: whopListenerEvents,
      }],
    }));
    expect(await ensureListenerWebhook(account, signal)).toEqual({ ok: true, data: "hook_fixture" });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("reads paginated deliveries, keeps the full body and reports missing payloads", async () => {
    mockSandbox();
    const row = fixture.deliveries.data[0];
    const raw = JSON.stringify(row?.request_body, null, 2);
    const fetch = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({
        data: [{ ...row, request_body: raw }],
        page_info: { end_cursor: "another-page", has_next_page: true },
      }))
      .mockResolvedValueOnce(Response.json({ data: [{ ...row, request_body: null }] }));
    const result = await readListenerDeliveries("hook_fixture", since, signal);
    expect(result.ok && result.data).toEqual({
      events: [{ id: "msg_fixture", type: "payment.succeeded", timestamp: "2026-12-28T10:00:00Z", checkoutId: "ch_fixture_1", body: raw }],
      missingBody: true,
    });
    expect(String(fetch.mock.calls[1]?.[0])).toContain("after=another-page");
  });

  it("maps recorded paid, declined and cancellation states through the webhook adapter", async () => {
    mockSandbox();
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json(fixture.payments))
      .mockResolvedValueOnce(Response.json(fixture.memberships));

    const result = await readListenerSnapshots(account, since, scope, signal, events);
    expect(result.ok && result.data.events.map(({ body }) =>
      mapWhopWebhook(whopEnvelopeSchema.parse(JSON.parse(body)), { membership: null, payment: null }),
    )).toMatchObject([
      { kind: "event", event: { id: "whop_payment_pay_fixture_1", type: "checkout.session.completed" } },
      { kind: "event", event: { type: "payment_intent.payment_failed", data: { failureCode: "generic_decline" } } },
      { kind: "event", event: { type: "provider.subscription.state", data: { cancel_at_period_end: true } } },
    ]);
  });

  it("keeps a recovered one-time pack on the checkout fulfillment path", async () => {
    mockSandbox();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({
      ...fixture.payments,
      data: [{
        ...fixture.payments.data[0],
        billing_reason: "one_time",
        membership_id: null,
        metadata: { userId: "fixture-user", type: "credit_pack" },
      }],
    }));
    const result = await readListenerSnapshots(account, since, {
      ...scope, memberships: new Set(),
    }, signal, events);
    expect(result.ok && result.data.events.map(({ body }) =>
      mapWhopWebhook(whopEnvelopeSchema.parse(JSON.parse(body)), { membership: null, payment: null }),
    )).toMatchObject([{
      kind: "event",
      event: { type: "checkout.session.completed", data: {
        id: "ch_fixture_1", metadata: { type: "credit_pack" },
      } },
    }]);
  });

  it("leaves two unreconciled paid signups for the same buyer for review", async () => {
    mockSandbox();
    const paid = fixture.payments.data[0];
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({
      ...fixture.payments,
      data: [
        paid,
        { ...paid, id: "pay_fixture_3", checkout_configuration_id: "ch_fixture_3", membership_id: "mem_fixture_3" },
      ],
    })).mockResolvedValueOnce(Response.json(fixture.memberships));
    const result = await readListenerSnapshots(account, since, scope, signal, events);
    expect(result.ok && result.data.conflictingCheckouts).toEqual(["ch_fixture_1", "ch_fixture_3"]);
    expect(result.ok && result.data.events.every((event) => event.type !== "payment.succeeded")).toBe(true);
  });

  it("ignores Whop payments for checkouts not in the local database", async () => {
    mockSandbox();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json(fixture.payments));
    const result = await readListenerSnapshots(account, since, {
      checkouts: new Map(), memberships: new Set(), settledPayments: new Set(),
    }, signal, events);
    expect(result.ok && result.data.events).toEqual([]);
  });
});
