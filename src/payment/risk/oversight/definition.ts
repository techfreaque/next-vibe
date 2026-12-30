import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ApiVerificationStatusDB } from "@/api-keys/unlock/enum";
import {
  DisputeStatusDB,
  PaymentProvider,
  PaymentProviderDB,
} from "@/payment/enum";

import { RefundAppealStatusDB } from "../appeal/enum";
import { paymentAttemptActivitySchema } from "../attempt-activity";
import { PaymentRiskActionDB, PaymentRiskLevelDB } from "../enum";
import {
  HoldDecisionDB,
  HoldOutcomeDB,
  HoldReasonDB,
} from "../hold-review/enum";
import { PAYMENT_RISK_OVERSIGHT_ALIAS } from "./constants";
import { OversightView, OversightViewDB, OversightViewOptions } from "./enum";
import { oversightSignalSchema } from "./evidence";
import { scopedTranslation } from "./i18n";

const widget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.PaymentRiskOversightWidget,
  })),
);

const scoredPaymentSchema = z.object({
  paymentTransactionId: z.uuid(),
  provider: z.enum(PaymentProviderDB),
  amount: z.number(),
  currency: z.enum(CurrenciesArr),
  score: z.number().int(),
  level: z.enum(PaymentRiskLevelDB),
  action: z.enum(PaymentRiskActionDB),
  signals: z.array(oversightSignalSchema),
  attemptActivity: paymentAttemptActivitySchema.nullable(),
  assessedAt: dateSchema,
  /** Review hold decision for this payment (Whop `review` rule), if any. */
  hold: z
    .object({
      decision: z.enum(HoldDecisionDB),
      reason: z.enum(HoldReasonDB),
      outcome: z.enum(HoldOutcomeDB),
      decidedAt: dateSchema,
      decisionMs: z.number().nonnegative().nullable().default(null),
    })
    .nullable(),
});

export const oversightDisputeSchema = z.object({
  id: z.uuid(),
  paymentTransactionId: z.uuid().nullable(),
  customer: z
    .object({ id: z.uuid(), name: z.string() })
    .nullable()
    .default(null),
  provider: z.enum([PaymentProvider.STRIPE, PaymentProvider.WHOP]),
  status: z.enum(DisputeStatusDB).nullable(),
  amount: z.coerce.number().nullable(),
  currency: z
    .string()
    .regex(/^[A-Z]{3}$/u)
    .nullable(),
  updatedAt: dateSchema,
  evidenceDueBy: dateSchema.nullable(),
  chargebackVerified: z.boolean(),
});

const appealSchema = z.object({
  id: z.uuid(),
  userId: z.uuid().nullable(),
  deletedUserRef: z.string().nullable().optional(),
  submittedAt: dateSchema,
  decidedAt: dateSchema.nullable(),
});

const { view: dashboardView, ...settings } = dashboardFields(
  scopedTranslation,
  { period: "holdTiming" },
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "risk", "oversight"],
  aliases: [PAYMENT_RISK_OVERSIGHT_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "payments",
  subCategory: "Providers",
  tags: ["title", "view.disputes", "view.refundAppeals"],
  icon: "shield",
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE],
  ui: { kind: "dashboard", job: "get-paid", scope: "platform" },
  fields: customWidgetObject({
    render: widget,
    usage: { request: "data", response: true },
    children: {
      ...settings,
      dashboardView: {
        ...dashboardView,
        schema: dashboardView.schema.optional(),
      },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "holdTiming",
        figures: "holdTiming",
      }),
      lifetime: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "holdTiming",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      medianHoldDuration: senseFigureField(scopedTranslation, "scalar", {
        label: "holdMedian",
        description: "holdTiming",
      }),
      slowestHoldDuration: senseFigureField(scopedTranslation, "scalar", {
        label: "holdSlowest",
        description: "holdTiming",
      }),
      view: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "listing",
        options: OversightViewOptions,
        includeInCacheKey: true,
        schema: z.enum(OversightViewDB).default(OversightView.PAYMENTS),
      }),
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "search",
        includeInCacheKey: true,
        schema: z.string().trim().max(160).optional(),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "page",
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(1).max(1_000_000).default(1),
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "limit",
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(1).max(100).default(20),
      }),
      resultView: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "listing",
        schema: z.enum(OversightViewDB),
      }),
      currentPage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "page",
        schema: z.number().int().positive(),
      }),
      hasMore: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "next",
        schema: z.boolean(),
      }),
      holdTiming: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "holdTiming",
        schema: z
          .object({
            medianMs: z.number().nonnegative(),
            slowestMs: z.number().nonnegative(),
          })
          .nullable()
          .default(null),
      }),
      payments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "view.payments",
        schema: z.array(scoredPaymentSchema),
      }),
      disputes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "view.disputes",
        schema: z.array(oversightDisputeSchema),
      }),
      idAppeals: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "view.idAppeals",
        schema: z.array(
          appealSchema.extend({ status: z.enum(ApiVerificationStatusDB) }),
        ),
      }),
      refundAppeals: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "view.refundAppeals",
        schema: z.array(
          appealSchema.extend({
            paymentTransactionId: z.uuid(),
            status: z.enum(RefundAppealStatusDB),
          }),
        ),
      }),
      cryptoRefunds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "view.cryptoRefunds",
        schema: z
          .array(
            z.object({
              paymentTransactionId: z.uuid(),
              userId: z.uuid().nullable(),
              amount: z.coerce.number(),
              currency: z.enum(CurrenciesArr),
              openedAt: dateSchema,
            }),
          )
          .default([]),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "error.validation",
      description: "error.validation",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "error.network",
      description: "error.network",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "error.unauthorized",
      description: "error.unauthorized",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "error.forbidden",
      description: "error.forbidden",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "error.notFound",
      description: "error.notFound",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "error.server",
      description: "error.server",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "error.unknown",
      description: "error.unknown",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "error.unsaved",
      description: "error.unsaved",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "error.conflict",
      description: "error.conflict",
    },
  },
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: {
      default: { view: OversightView.PAYMENTS, page: 1, limit: 20 },
      disputes: { view: OversightView.DISPUTES, page: 1, limit: 20 },
      idAppeals: { view: OversightView.ID_APPEALS, page: 1, limit: 20 },
      refundAppeals: { view: OversightView.REFUND_APPEALS, page: 1, limit: 20 },
      cryptoRefunds: { view: OversightView.CRYPTO_REFUNDS, page: 1, limit: 20 },
    },
    responses: {
      default: {
        resultView: OversightView.PAYMENTS,
        currentPage: 1,
        hasMore: false,
        holdTiming: null,
        payments: [],
        disputes: [],
        idAppeals: [],
        refundAppeals: [],
        cryptoRefunds: [],
      },
    },
  },
});

export type PaymentRiskOversightRequest = typeof GET.types.RequestOutput;
export type PaymentRiskOversightResponse = typeof GET.types.ResponseOutput;

export default { GET };
