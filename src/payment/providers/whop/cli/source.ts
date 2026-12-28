import "server-only";

import { z } from "zod";

import {
  isWhopPaymentHeld,
  listWhopPayments,
  WHOP_API_VERSION_DATE,
  whopListSchema,
  whopMembershipSchema,
  type WhopPayment,
  whopRequest,
  type WhopResult,
} from "../api";
import { whopEnvelopeSchema, whopFailureData } from "../events";

export const whopListenerEvents = [
  "payment.succeeded",
  "payment.failed",
  "payment.pending",
  "payment.authorized",
  "payment.canceled",
  "membership.activated",
  "membership.deactivated",
  "membership.updated",
  "membership.cancel_at_period_end_changed",
  "refund.created",
  "refund.updated",
  "dispute.created",
  "dispute.updated",
  "dispute_alert.created",
  "resolution_center_case.created",
] as const;

export const WHOP_LISTENER_LOOKBACK_MS = 30 * 24 * 60 * 60 * 1000;
const webhookUrl = "https://vibe-whop-listener.invalid/webhook";
const webhookTitle = "Vibe local sandbox listener";
const webhookSchema = z.object({
  id: z.string(),
  url: z.string(),
  enabled: z.boolean(),
  events: z.array(z.string()),
});

const deliverySchema = z.object({
  sent_at: z.iso.datetime({ offset: true }),
  request_body: z.json().optional(),
});

const membershipSnapshotSchema = whopMembershipSchema.extend({
  created_at: z.string(),
  updated_at: z.string().nullish(),
});

export interface LocalWhopObjects {
  checkouts: ReadonlyMap<string, string>;
  settledPayments: ReadonlySet<string>;
  memberships: ReadonlySet<string>;
  checkoutFilter?: ReadonlySet<string>;
}

export interface ListenerEvent {
  id: string;
  type: string;
  timestamp: string;
  checkoutId?: string;
  body: string;
}

interface WhopPage<T> {
  data: T[];
  page_info?: {
    has_next_page?: boolean | null;
    end_cursor?: string | null;
  } | null;
}

async function collectPages<T>(
  read: (cursor?: string) => Promise<WhopResult<WhopPage<T>>>,
  signal: AbortSignal,
): Promise<WhopResult<T[]>> {
  const rows: T[] = [];
  const seen = new Set<string>();
  let cursor: string | undefined;
  while (!signal.aborted) {
    const page = await read(cursor);
    if (!page.ok) {
      return page;
    }
    rows.push(...page.data.data);
    if (!page.data.page_info?.has_next_page) {
      return { ok: true, data: rows };
    }
    const next = page.data.page_info.end_cursor;
    if (!next || seen.has(next)) {
      return {
        ok: false,
        status: 0,
        message: "Invalid Whop pagination cursor",
      };
    }
    seen.add(next);
    cursor = next;
  }
  return { ok: false, status: 0, message: "Listener stopped" };
}

export async function ensureListenerWebhook(
  accountId: string,
  signal: AbortSignal,
): Promise<WhopResult<string>> {
  const hooks = await collectPages(
    (after) =>
      whopRequest({
        method: "GET",
        path: "/webhooks",
        query: { account_id: accountId, first: "100", ...(after && { after }) },
        schema: whopListSchema(webhookSchema),
        signal,
      }),
    signal,
  );
  if (!hooks.ok) {
    return hooks;
  }
  const hook = hooks.data.find((entry) => entry.url === webhookUrl);
  const available = hooks.data.find(
    (entry) =>
      entry.enabled &&
      whopListenerEvents.every((type) => entry.events.includes(type)),
  );
  if (available) {
    return { ok: true, data: available.id };
  }
  if (signal.aborted) {
    return { ok: false, status: 0, message: "Listener stopped" };
  }
  const response = await whopRequest({
    method: hook ? "PATCH" : "POST",
    path: hook ? `/webhooks/${encodeURIComponent(hook.id)}` : "/webhooks",
    schema: webhookSchema,
    signal,
    ...(hook ? {} : { idempotencyKey: "vibe-whop-local-listener-v1" }),
    body: {
      ...(hook ? {} : { url: webhookUrl, resource_id: accountId }),
      title: webhookTitle,
      api_version_date: WHOP_API_VERSION_DATE,
      enabled: true,
      events: [...whopListenerEvents],
    },
  });
  return response.ok ? { ok: true, data: response.data.id } : response;
}

export async function readListenerDeliveries(
  webhookId: string,
  since: string,
  signal: AbortSignal,
): Promise<WhopResult<{ events: ListenerEvent[]; missingBody: boolean }>> {
  const rows = await collectPages(
    (after) =>
      whopRequest({
        method: "GET",
        path: `/webhooks/${encodeURIComponent(webhookId)}/deliveries`,
        query: { first: "100", sent_after: since, ...(after && { after }) },
        schema: whopListSchema(deliverySchema),
        signal,
      }),
    signal,
  );
  if (!rows.ok) {
    return rows;
  }
  const events: ListenerEvent[] = [];
  let missingBody = false;
  for (const row of rows.data) {
    const payload =
      typeof row.request_body === "string"
        ? parseStoredBody(row.request_body)
        : row.request_body;
    const parsed = whopEnvelopeSchema.safeParse(payload);
    if (!parsed.success) {
      missingBody = true;
      continue;
    }
    events.push({
      id: parsed.data.id,
      type: parsed.data.type,
      timestamp: parsed.data.timestamp ?? row.sent_at,
      checkoutId:
        typeof parsed.data.data.checkout_configuration_id === "string"
          ? parsed.data.data.checkout_configuration_id
          : undefined,
      body:
        typeof row.request_body === "string"
          ? row.request_body
          : JSON.stringify(row.request_body),
    });
  }
  return { ok: true, data: { events, missingBody } };
}

function parseStoredBody(
  body: string,
): z.infer<typeof deliverySchema>["request_body"] {
  try {
    return z.json().safeParse(JSON.parse(body)).data;
  } catch {
    return undefined;
  }
}

function paymentType(payment: WhopPayment): string | undefined {
  if (payment.status === "paid") {
    return "payment.succeeded";
  }
  if (isWhopPaymentHeld(payment)) {
    return "payment.authorized";
  }
  if (payment.status === "void" || payment.substatus === "canceled") {
    return "payment.canceled";
  }
  if (whopFailureData(payment)) {
    return "payment.failed";
  }
  if (payment.status === "pending") {
    return "payment.pending";
  }
  return undefined;
}

function snapshotEvent(
  accountId: string,
  type: string,
  resourceId: string,
  timestamp: string,
  data: WhopPayment | z.infer<typeof membershipSnapshotSchema>,
): ListenerEvent {
  const id = `msg_vibe_${type}_${resourceId}_${timestamp}`;
  return {
    id,
    type,
    timestamp,
    checkoutId:
      "checkout_configuration_id" in data
        ? (data.checkout_configuration_id ?? undefined)
        : undefined,
    body: JSON.stringify({ id, type, timestamp, account_id: accountId, data }),
  };
}

export async function readListenerSnapshots(
  accountId: string,
  since: string,
  local: LocalWhopObjects,
  signal: AbortSignal,
  events: ReadonlySet<string>,
): Promise<
  WhopResult<{ events: ListenerEvent[]; conflictingCheckouts: string[] }>
> {
  const payments = await collectPages(
    (cursor) => listWhopPayments({ accountId, since, cursor, signal }),
    signal,
  );
  if (!payments.ok) {
    return payments;
  }
  // A missed webhook can leave two paid signups with no local primary plan.
  // Normal fulfillment closes sibling checkout links and turns off duplicate
  // renewals. Keep both intact until the operator has decided how to recover.
  const paidSignups = new Map<string, WhopPayment[]>();
  for (const payment of payments.data) {
    const owner = local.checkouts.get(payment.checkout_configuration_id ?? "");
    if (
      owner &&
      payment.status === "paid" &&
      payment.membership_id &&
      payment.billing_reason === "subscription_create" &&
      !local.settledPayments.has(payment.id)
    ) {
      const signups = paidSignups.get(owner) ?? [];
      signups.push(payment);
      paidSignups.set(owner, signups);
    }
  }
  const conflicts = new Map<string, string>();
  for (const signups of paidSignups.values()) {
    if (new Set(signups.map((payment) => payment.membership_id)).size > 1) {
      for (const payment of signups) {
        if (payment.checkout_configuration_id) {
          conflicts.set(payment.id, payment.checkout_configuration_id);
        }
      }
    }
  }

  const results: ListenerEvent[] = [];
  for (const payment of payments.data) {
    if (
      local.checkoutFilter &&
      !local.checkoutFilter.has(payment.checkout_configuration_id ?? "") &&
      !local.memberships.has(payment.membership_id ?? "")
    ) {
      continue;
    }
    if (conflicts.has(payment.id) || local.settledPayments.has(payment.id)) {
      continue;
    }
    if (
      !local.checkouts.has(payment.checkout_configuration_id ?? "") &&
      !local.memberships.has(payment.membership_id ?? "")
    ) {
      continue;
    }
    const type = paymentType(payment);
    const timestamp =
      type === "payment.succeeded"
        ? (payment.paid_at ?? payment.created_at)
        : (payment.last_payment_attempt_at ??
          payment.updated_at ??
          payment.created_at);
    if (type && timestamp) {
      results.push(
        snapshotEvent(accountId, type, payment.id, timestamp, payment),
      );
    }
  }

  if (
    [...events].some((type) => type.startsWith("membership.")) &&
    local.memberships.size > 0
  ) {
    const memberships = await collectPages(
      (after) =>
        whopRequest({
          method: "GET",
          path: "/memberships",
          query: {
            account_id: accountId,
            first: "100",
            ...(after && { after }),
          },
          schema: whopListSchema(membershipSnapshotSchema),
          signal,
        }),
      signal,
    );
    if (!memberships.ok) {
      return memberships;
    }
    for (const membership of memberships.data) {
      if (!local.memberships.has(membership.id)) {
        continue;
      }
      const type = membership.cancel_at_period_end
        ? "membership.cancel_at_period_end_changed"
        : membership.status === "canceled" || membership.status === "expired"
          ? "membership.deactivated"
          : "membership.updated";
      results.push(
        snapshotEvent(
          accountId,
          type,
          membership.id,
          membership.updated_at ?? membership.created_at,
          membership,
        ),
      );
    }
  }
  return {
    ok: true,
    data: {
      events: results,
      conflictingCheckouts: [...new Set(conflicts.values())],
    },
  };
}
