/**
 * Whop REST client (raw fetch, no SDK).
 *
 * Docs (read 2026-11-27): https://docs.whop.com/llms.txt, spec
 * https://api.whop.com/api/v1/openapi.json (x-api-version-date 2026-11-25).
 * Every call pins Api-Version-Date so field names stay stable: variants
 * (plan_ ids) instead of plans, account_id instead of company_id, money
 * objects instead of bare numbers.
 */

import "server-only";

import { type SQL, sql } from "drizzle-orm";
import { fetchProviderForRequest as providerFetch } from "next-vibe/agent/ai-stream/testing/fetch-cache";
import { parseError } from "next-vibe/core/utils/parse-error";
import { z } from "zod";

import { decimalToMinor } from "../../money";
import { whopFingerprintCardSchema } from "../../risk/card-identity/whop";
import { getWhopCredentials } from "./config";

export const WHOP_API_VERSION_DATE = "2026-11-25";
const WHOP_SCHEDULE_API_VERSION_DATE = "2026-12-23";

/** Money object since 2026-09-02-1; older pins and some fields send numbers. */
export const whopMoneySchema = z.union([
  z.number(),
  z.string(),
  z.object({
    amount: z.union([z.string(), z.number()]),
    currency: z.string().optional(),
    decimals: z.number().optional(),
  }),
]);
export type WhopMoney = z.infer<typeof whopMoneySchema>;

/** Major units (string/number/money object) to minor units (cents). */
export function whopMoneyToMinor(
  value: WhopMoney | null | undefined,
): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value !== "object") {
    return decimalToMinor(value) ?? null;
  }
  return value.decimals === undefined || value.decimals === 2
    ? (decimalToMinor(value.amount) ?? null)
    : null;
}

/** Whop refund receipts may express the debit as a negative amount. */
export function whopRefundMoney(
  value: WhopMoney | null | undefined,
  fallbackCurrency?: string | null,
): { minor: number; currency: string } | null {
  if (value === null || value === undefined) {
    return null;
  }
  const currency = (
    typeof value === "object"
      ? (value.currency ?? fallbackCurrency)
      : fallbackCurrency
  )?.toUpperCase();
  const raw = typeof value === "object" ? value.amount : value;
  const amount =
    typeof raw === "string" ? raw.replace(/^-/, "") : Math.abs(raw);
  const minor = whopMoneyToMinor(
    typeof value === "object" ? { ...value, amount } : amount,
  );
  return currency && /^[A-Z]{3}$/u.test(currency) && minor !== null
    ? { currency, minor }
    : null;
}

/** Whop may repeat the gross amount as subtotal on tax-inclusive checkouts. */
export function whopNetOfBuyerTax(
  totalMinor: number,
  subtotalMinor: number,
  taxMinor: number,
): number | undefined {
  const net = totalMinor - taxMinor;
  return net > 0 && (subtotalMinor === totalMinor || subtotalMinor === net)
    ? net
    : undefined;
}

const metadataSchema = z
  .record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]))
  .nullable()
  .optional();

/**
 * Payment metadata key that names our checkout. Whop sets
 * `checkout_configuration_id` only for payments made on its own page.
 */
export const WHOP_CHECKOUT_ID_KEY = "whopCheckoutId";

/** The checkout a raw payment in a stored webhook belongs to. */
export function whopCheckoutIdSql(payment: SQL): SQL {
  return sql`coalesce(${payment}->>'checkout_configuration_id', ${payment} #>> ${sql.raw(`'{metadata,${WHOP_CHECKOUT_ID_KEY}}'`)})`;
}

/** The checkout id our own card form wrote into the payment, if any. */
export function whopCheckoutIdFromMetadata(
  metadata: { [key: string]: JsonValue } | null | undefined,
): string | null {
  const id = metadata?.[WHOP_CHECKOUT_ID_KEY];
  return typeof id === "string" ? id : null;
}

export const whopPaymentFields = z.object({
  id: z.string(),
  account_id: z.string().nullish(),
  status: z.string().nullable().optional(),
  substatus: z.string().nullable().optional(),
  billing_reason: z.string().nullable().optional(),
  currency: z.string().nullable().optional(),
  total: whopMoneySchema.nullable().optional(),
  subtotal: whopMoneySchema.nullable().optional(),
  surcharge: whopMoneySchema.nullable().optional(),
  tax_amount: whopMoneySchema.nullable().optional(),
  refunded_amount: whopMoneySchema.nullable().optional(),
  amount_charged: whopMoneySchema.nullish(),
  amount_after_fees: whopMoneySchema.nullish(),
  presentment_total: whopMoneySchema.nullish(),
  presentment_refunded_amount: whopMoneySchema.nullish(),
  payment_totals: z
    .object({ presentment_total: whopMoneySchema.nullish() })
    .nullish(),
  refundable: z.boolean().nullish(),
  voidable: z.boolean().nullish(),
  paid_at: z.string().nullable().optional(),
  created_at: z.string().nullable().optional(),
  updated_at: z.string().nullish(),
  refunded_at: z.string().nullish(),
  last_payment_attempt_at: z.string().nullish(),
  membership_id: z.string().nullable().optional(),
  variant_id: z.string().nullable().optional(),
  product_id: z.string().nullable().optional(),
  checkout_configuration_id: z.string().nullable().optional(),
  // Latest failed attempt: normalized code ("insufficient_funds",
  // "bank_declined", ...) and Whop's plain-words reason.
  decline_code: z.string().nullable().optional(),
  failure_message: z.string().nullable().optional(),
  // Cardholder details for ID checks and hashed comparison evidence.
  billing_address: z
    .object({
      name: z.string().nullable().optional(),
      country: z.string().nullable().optional(),
      city: z.string().nullish(),
      state: z.string().nullish(),
      postal_code: z.string().nullish(),
      line1: z.string().nullish(),
    })
    .nullable()
    .optional(),
  payment_instrument: z
    .object({
      payment_method_type: z.string().nullish(),
      card: whopFingerprintCardSchema
        .extend({ issuing_country: z.string().nullish() })
        .nullable()
        .optional(),
    })
    .nullable()
    .optional(),
  ip_address: z.string().nullish(),
  risk_score: z.number().min(0).max(100).nullish().catch(null),
  risk_level: z.string().nullish(),
  three_ds_verified: z.boolean().nullable().optional(),
  avs_check: z.string().nullish(),
  payment_method_type: z.string().nullish(),
  verification_checks: z
    .object({
      card_holder_name: z.string().nullable().optional(),
      address_line1: z.string().nullish(),
      zip_code: z.string().nullish(),
    })
    .nullable()
    .optional(),
  dispute_alerted_at: z.string().nullable().optional(),
  auto_refunded: z.boolean().nullish(),
  // Authorization hold (payment rule `review` or capture: false).
  auto_capture_at: z.string().nullish(),
  payment_rule_matches: z.array(z.object({ action: z.string() })).nullish(),
  capture_expires_at: z.string().nullish(),
  payment_method_id: z.string().nullish(),
  customer_email: z.string().nullish(),
  user: z.object({ id: z.string().nullish() }).nullish(),
  metadata: metadataSchema,
});
/** A payment, with the checkout id wherever Whop put it. */
export const whopPaymentSchema = whopPaymentFields.transform((payment) => ({
  ...payment,
  checkout_configuration_id:
    payment.checkout_configuration_id ??
    whopCheckoutIdFromMetadata(payment.metadata),
}));
export type WhopPayment = z.infer<typeof whopPaymentSchema>;

export const whopMembershipSchema = z.object({
  id: z.string(),
  status: z.string(),
  cancel_at_period_end: z.boolean().nullable().optional(),
  current_period_start: z.string().nullable().optional(),
  current_period_end: z.string().nullable().optional(),
  canceled_at: z.string().nullable().optional(),
  // Why the member canceled: category, the account's own option label as
  // the member saw it, and the free-text note.
  cancel_option: z.string().nullable().optional(),
  cancellation_reason: z.string().nullable().optional(),
  feedback_option: z
    .object({ label: z.string().nullable().optional() })
    .nullable()
    .optional(),
  billing_period_days: z.number().nullable().optional(),
  cancels_at: z.string().nullish(),
  collection_method: z.string().nullish(),
  promo_code_id: z.string().nullish(),
  renewal_price: whopMoneySchema.nullish(),
  scheduled_variant_id: z.string().nullish(),
  variant_id: z.string().nullish(),
  manage_url: z.string().nullable().optional(),
  metadata: metadataSchema,
});
export type WhopMembership = z.infer<typeof whopMembershipSchema>;

export const whopRefundSchema = z.object({
  id: z.string(),
  status: z.string().nullable().optional(),
  // Why Whop refunded: "dispute_alert" = dispute protection refunded on the
  // card issuer's alert. Only GET /refunds/{id} carries it, webhooks do not;
  // the nested payment is often null there.
  reason: z.string().nullable().optional(),
  payment_id: z.string().nullable().optional(),
  payment: z
    .object({
      id: z.string(),
      dispute_alerted_at: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  amount: whopMoneySchema.nullable().optional(),
  presentment_amount: whopMoneySchema.nullish(),
  original_amount: whopMoneySchema.nullish(),
  currency: z.string().nullable().optional(),
  created_at: z.string().nullable().optional(),
  provider_created_at: z.string().nullish(),
  visa_rdr: z.boolean().nullish(),
  metadata: metadataSchema,
});

export type WhopRefund = z.infer<typeof whopRefundSchema>;

/** Whop refund reason of a dispute-protection refund (issuer alert). */
export const WHOP_DISPUTE_ALERT_REASON = "dispute_alert";

export const whopDisputeSchema = z.object({
  id: z.string(),
  status: z.string().nullable().optional(),
  reason: z.string().nullable().optional(),
  amount: whopMoneySchema.nullable().optional(),
  created_at: z.string().nullable().optional(),
  payment: z
    .object({ id: z.string(), amount: z.number().nullable().optional() })
    .nullable()
    .optional(),
});

/** `dispute_alert.created`: an issuer alert or early fraud warning. */
export const whopDisputeAlertSchema = z.object({
  id: z.string(),
  payment_id: z.string(),
  type: z.string().nullable().optional(),
  reason: z.string().nullable().optional(),
  auto_refunded: z.boolean().nullable().optional(),
});

/** `resolution_center_case.created`: the customer claims money back at Whop. */
export const whopResolutionCaseSchema = z.object({
  id: z.string(),
  payment: z.object({ id: z.string() }),
  reason: z.string().nullable().optional(),
  // Both null while the case is open.
  outcome: z.string().nullable().optional(),
  refund: z.string().nullable().optional(),
});

export const whopCheckoutConfigurationSchema = z.object({
  id: z.string(),
  purchase_url: z.string(),
  metadata: metadataSchema,
  variant: z.object({ id: z.string() }).nullable().optional(),
});

export const whopProductSchema = z.object({
  id: z.string(),
  title: z.string(),
  headline: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  metadata: metadataSchema,
});
export type WhopProduct = z.infer<typeof whopProductSchema>;

export const whopVariantSchema = z.object({
  id: z.string(),
  adaptive_pricing_enabled: z.boolean().optional(),
  product: z.object({ id: z.string() }).nullable().optional(),
  billing_type: z.string().nullable().optional(),
  billing_period: z.number().nullable().optional(),
  initial_price: whopMoneySchema.nullable().optional(),
  renewal_price: whopMoneySchema.nullable().optional(),
  tax_type: z.string().nullish(),
  currency: z.string().nullable().optional(),
  visibility: z.string().nullable().optional(),
  purchase_url: z.string().nullable().optional(),
  metadata: metadataSchema,
});
export type WhopVariant = z.infer<typeof whopVariantSchema>;

export function whopListSchema<T extends z.ZodType>(
  item: T,
): z.ZodObject<{
  data: z.ZodArray<T>;
  page_info: z.ZodOptional<
    z.ZodNullable<
      z.ZodObject<{
        end_cursor: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        has_next_page: z.ZodOptional<z.ZodNullable<z.ZodBoolean>>;
      }>
    >
  >;
}> {
  return z.object({
    data: z.array(item),
    page_info: z
      .object({
        end_cursor: z.string().nullable().optional(),
        has_next_page: z.boolean().nullable().optional(),
      })
      .nullable()
      .optional(),
  });
}

export type WhopResult<T> = (
  | { ok: true; data: T }
  | { ok: false; status: number; message: string }
) & { remoteRequestId?: string };

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

/**
 * One Whop API call, parsed with `schema`. Never throws. POSTs carry an
 * Idempotency-Key when given (Whop replays the stored response for 24 h).
 */
export async function whopRequest<T extends z.ZodType>(params: {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  schema: T;
  body?: { [key: string]: JsonValue };
  query?: Record<string, string>;
  idempotencyKey?: string;
  apiVersionDate?: string;
  signal?: AbortSignal;
}): Promise<WhopResult<z.infer<T>>> {
  const { apiKey, baseUrl: base } = getWhopCredentials();
  if (!apiKey) {
    return { ok: false, status: 0, message: "Whop API key missing" };
  }
  const search = params.query
    ? `?${new URLSearchParams(params.query).toString()}`
    : "";
  try {
    const response = await providerFetch(`${base}${params.path}${search}`, {
      method: params.method,
      signal: params.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Api-Version-Date": params.apiVersionDate ?? WHOP_API_VERSION_DATE,
        ...(params.body ? { "Content-Type": "application/json" } : {}),
        ...(params.idempotencyKey
          ? { "Idempotency-Key": params.idempotencyKey }
          : {}),
      },
      body: params.body ? JSON.stringify(params.body) : undefined,
    });
    const requestId = response.headers.get("x-request-id");
    const correlation =
      requestId && /^[a-zA-Z0-9._:-]{1,128}$/u.test(requestId)
        ? { remoteRequestId: requestId }
        : {};
    const text = await response.text();
    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: text.slice(0, 500),
        ...correlation,
      };
    }
    const parsed = params.schema.safeParse(text ? JSON.parse(text) : {});
    if (!parsed.success) {
      return {
        ok: false,
        status: response.status,
        message: `Unexpected Whop response: ${parsed.error.message.slice(0, 300)}`,
        ...correlation,
      };
    }
    return { ok: true, data: parsed.data, ...correlation };
  } catch (error) {
    return { ok: false, status: 0, message: parseError(error).message };
  }
}

export function getWhopMembership(
  membershipId: string,
): Promise<WhopResult<WhopMembership>> {
  return whopRequest({
    method: "GET",
    path: `/memberships/${encodeURIComponent(membershipId)}`,
    schema: whopMembershipSchema,
  });
}

export function getWhopPlanChangeMembership(
  membershipId: string,
): Promise<WhopResult<WhopMembership>> {
  return whopRequest({
    method: "GET",
    path: `/memberships/${encodeURIComponent(membershipId)}`,
    schema: whopMembershipSchema,
    apiVersionDate: WHOP_SCHEDULE_API_VERSION_DATE,
  });
}

export function getWhopVariant(
  variantId: string,
): Promise<WhopResult<WhopVariant>> {
  return whopRequest({
    method: "GET",
    path: `/variants/${encodeURIComponent(variantId)}`,
    schema: whopVariantSchema,
  });
}

export function scheduleWhopMembershipVariant(
  membershipId: string,
  variantId: string | null,
): Promise<WhopResult<WhopMembership>> {
  return whopRequest({
    method: "PATCH",
    path: `/memberships/${encodeURIComponent(membershipId)}`,
    schema: whopMembershipSchema,
    apiVersionDate: WHOP_SCHEDULE_API_VERSION_DATE,
    body: { scheduled_variant_id: variantId },
  });
}

/** Takes back a cancellation at the end of the paid period. */
export function keepWhopMembership(
  membershipId: string,
): Promise<WhopResult<WhopMembership>> {
  return whopRequest({
    method: "PATCH",
    path: `/memberships/${encodeURIComponent(membershipId)}`,
    schema: whopMembershipSchema,
    apiVersionDate: WHOP_SCHEDULE_API_VERSION_DATE,
    body: { cancel_at_period_end: false },
  });
}

export function getWhopPayment(
  paymentId: string,
  signal?: AbortSignal,
): Promise<WhopResult<WhopPayment>> {
  return whopRequest({
    method: "GET",
    signal,
    path: `/payments/${encodeURIComponent(paymentId)}`,
    schema: whopPaymentSchema,
  });
}

const whopPaymentPageSchema = z.object({
  data: z.array(whopPaymentSchema),
  page_info: z.object({
    end_cursor: z.string().nullable(),
    has_next_page: z.boolean(),
  }),
});
export type WhopPaymentPage = z.infer<typeof whopPaymentPageSchema>;

export function listWhopPayments(params: {
  accountId: string;
  membershipId?: string;
  paidRenewalsOnly?: boolean;
  since?: string;
  before?: string;
  cursor?: string;
  heldOnly?: boolean;
  signal?: AbortSignal;
}): Promise<WhopResult<WhopPaymentPage>> {
  return whopRequest({
    method: "GET",
    path: "/payments",
    schema: whopPaymentPageSchema,
    signal: params.signal,
    ...(params.paidRenewalsOnly && {
      apiVersionDate: WHOP_SCHEDULE_API_VERSION_DATE,
    }),
    query: {
      account_id: params.accountId,
      ...(params.membershipId && { membership_id: params.membershipId }),
      ...(params.paidRenewalsOnly && {
        statuses: "paid",
        substatuses: "succeeded",
        billing_reasons: "subscription_cycle",
      }),
      ...(params.since && { created_after: params.since }),
      ...(params.before && { created_before: params.before }),
      ...(params.heldOnly && {
        statuses: WHOP_HELD_STATUS,
      }),
      first: "100",
      ...(params.cursor && { after: params.cursor }),
    },
  });
}

export function getWhopRefund(
  refundId: string,
): Promise<WhopResult<WhopRefund>> {
  return whopRequest({
    method: "GET",
    path: `/refunds/${encodeURIComponent(refundId)}`,
    schema: whopRefundSchema,
  });
}

const whopRefundPageSchema = whopListSchema(whopRefundSchema);

export function listWhopPaymentRefunds(
  paymentId: string,
  after?: string,
  accountId?: string,
  signal?: AbortSignal,
): Promise<WhopResult<z.infer<typeof whopRefundPageSchema>>> {
  return whopRequest({
    method: "GET",
    path: "/refunds",
    schema: whopRefundPageSchema,
    signal,
    query: {
      payment_id: paymentId,
      first: "100",
      ...(accountId && { account_id: accountId }),
      ...(after && { after }),
    },
  });
}

export function refundWhopPayment(
  paymentId: string,
  idempotencyKey: string,
  refund: { amount?: number; metadata: Record<string, string> } = {
    metadata: { protective_refund_id: idempotencyKey },
  },
  signal?: AbortSignal,
): Promise<WhopResult<WhopPayment>> {
  return whopRequest({
    method: "POST",
    signal,
    path: `/payments/${encodeURIComponent(paymentId)}/refund`,
    schema: whopPaymentSchema,
    idempotencyKey,
    body: {
      metadata: refund.metadata,
      ...(refund.amount !== undefined && { partial_amount: refund.amount }),
    },
  });
}

/** A held payment: authorized, waiting for capture or void. */
export const WHOP_HELD_STATUS = "authorized";
export const WHOP_HELD_SUBSTATUS = "requires_capture";

export function isWhopPaymentHeld(
  payment: Pick<WhopPayment, "status" | "substatus" | "paid_at">,
): boolean {
  return (
    payment.status === WHOP_HELD_STATUS &&
    !payment.paid_at &&
    payment.substatus !== "succeeded" &&
    payment.substatus !== "canceled" &&
    payment.substatus !== "voided"
  );
}

export function isWhopReviewHold(
  payment: Pick<WhopPayment, "auto_capture_at" | "payment_rule_matches">,
): boolean {
  return (
    Boolean(payment.auto_capture_at) ||
    Boolean(
      payment.payment_rule_matches?.some(({ action }) => action === "review"),
    )
  );
}

/** Capture a held payment for its full total (capture is all or nothing). */
export function captureWhopPayment(
  paymentId: string,
  idempotencyKey: string,
): Promise<WhopResult<WhopPayment>> {
  return whopRequest({
    method: "POST",
    path: `/payments/${encodeURIComponent(paymentId)}/capture`,
    schema: whopPaymentSchema,
    idempotencyKey,
    body: {},
  });
}

/** Release a held payment: nothing is charged, Whop revokes the access. */
export function voidWhopPayment(
  paymentId: string,
  idempotencyKey: string,
): Promise<WhopResult<WhopPayment>> {
  return whopRequest({
    method: "POST",
    path: `/payments/${encodeURIComponent(paymentId)}/void`,
    schema: whopPaymentSchema,
    idempotencyKey,
  });
}

export const whopPaymentRuleConditionSchema = z.object({
  field: z.string(),
  operator: z.string(),
  value: z.union([z.number(), z.string(), z.array(z.string())]),
});
export type WhopPaymentRuleCondition = z.infer<
  typeof whopPaymentRuleConditionSchema
>;

export const whopPaymentRuleSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.string(),
  action: z.string(),
  conditions: z.object({ all: z.array(whopPaymentRuleConditionSchema) }),
  metadata: z.record(z.string(), z.string()).nullish(),
});
export type WhopPaymentRule = z.infer<typeof whopPaymentRuleSchema>;

const whopPaymentRulePageSchema = whopListSchema(whopPaymentRuleSchema);

export async function listWhopPaymentRules(
  accountId: string,
): Promise<WhopResult<WhopPaymentRule[]>> {
  const rules: WhopPaymentRule[] = [];
  let after: string | undefined;
  for (let page = 0; page < 20; page++) {
    const result = await whopRequest({
      method: "GET",
      path: "/payment_rules",
      schema: whopPaymentRulePageSchema,
      query: { account_id: accountId, first: "100", ...(after && { after }) },
    });
    if (!result.ok) {
      return result;
    }
    rules.push(...result.data.data);
    const next = result.data.page_info?.end_cursor;
    if (!result.data.page_info?.has_next_page || !next) {
      break;
    }
    after = next;
  }
  return { ok: true, data: rules };
}

export interface WhopPaymentRuleInput {
  name: string;
  action: "allow" | "block" | "review" | "enforce_3ds";
  conditions: WhopPaymentRuleCondition[];
  metadata: Record<string, string>;
}

export function createWhopPaymentRule(
  accountId: string,
  rule: WhopPaymentRuleInput,
  idempotencyKey: string,
): Promise<WhopResult<WhopPaymentRule>> {
  return whopRequest({
    method: "POST",
    path: "/payment_rules",
    schema: whopPaymentRuleSchema,
    idempotencyKey,
    body: {
      account_id: accountId,
      name: rule.name,
      action: rule.action,
      metadata: rule.metadata,
      conditions: { all: rule.conditions },
    },
  });
}

/**
 * A rule's definition is fixed: replace creates its successor (new id) that
 * keeps the name, metadata and active state.
 */
export function replaceWhopPaymentRule(
  ruleId: string,
  rule: Pick<WhopPaymentRuleInput, "action" | "conditions">,
  idempotencyKey: string,
): Promise<WhopResult<WhopPaymentRule>> {
  return whopRequest({
    method: "POST",
    path: `/payment_rules/${encodeURIComponent(ruleId)}/replace`,
    schema: whopPaymentRuleSchema,
    idempotencyKey,
    body: { action: rule.action, conditions: { all: rule.conditions } },
  });
}

const deletedSchema = z.object({ id: z.string(), deleted: z.boolean() });

/**
 * Close a checkout configuration so its purchase URL takes no more payments.
 * Whop checkout links are reusable: one link took 8 card attempts from 8
 * fresh Whop accounts in 30 s and paid twice (2026-12-06). Already gone
 * (404) counts as closed.
 */
export async function deleteWhopCheckoutConfiguration(
  checkoutId: string,
): Promise<WhopResult<true>> {
  const result = await whopRequest({
    method: "DELETE",
    path: `/checkout_configurations/${encodeURIComponent(checkoutId)}`,
    schema: deletedSchema,
  });
  if (result.ok || result.status === 404) {
    return { ok: true, data: true };
  }
  return result;
}

const accountSchema = z.object({ id: z.string() });
let cachedAccountId: { key: string; id: string } | null = null;

/** Account id (biz_...) of the active key: env value, else GET /accounts/me. */
export async function getWhopAccountId(
  signal?: AbortSignal,
): Promise<WhopResult<string>> {
  const credentials = getWhopCredentials();
  if (credentials.accountId) {
    return { ok: true, data: credentials.accountId };
  }
  const cacheKey = `${credentials.environment}:${credentials.apiKey ?? ""}`;
  if (cachedAccountId?.key === cacheKey) {
    return { ok: true, data: cachedAccountId.id };
  }
  const account = await whopRequest({
    method: "GET",
    path: "/accounts/me",
    signal,
    schema: accountSchema,
  });
  if (!account.ok) {
    return account;
  }
  cachedAccountId = { key: cacheKey, id: account.data.id };
  return { ok: true, data: account.data.id };
}
