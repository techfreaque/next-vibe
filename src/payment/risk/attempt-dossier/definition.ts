import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { networkSchema } from "@/leads/geo/asn/network-type";

import { PaymentProviderDB, PaymentStatusDB, RefundStatusDB } from "../../enum";
import {
  assessmentSchema,
  attemptReportSchema,
  blockReasonSchema,
  failureCodeSchema,
  providerAttemptSchema,
} from "./evidence";
import { scopedTranslation } from "./i18n";

export const dossierPageSize = 25;
export const PAYMENT_ATTEMPT_DOSSIER_ALIAS = "payment-attempt-dossier" as const;

const widget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.PaymentAttemptDossierWidget,
  })),
);

const paymentSchema = z.object({
  id: z.uuid(),
  provider: z.enum(PaymentProviderDB),
  status: z.enum(PaymentStatusDB),
  amount: z.number().optional(),
  currency: z.enum(CurrenciesArr).optional(),
  createdAt: z.iso.datetime(),
  latestFailureCode: failureCodeSchema.nullable(),
  declinedBeforePayment: z.boolean().default(false),
  assessment: assessmentSchema.nullable(),
  network: networkSchema.optional(),
  providerAttempts: z.array(providerAttemptSchema),
  refunds: z.array(z.object({ id: z.uuid(), status: z.enum(RefundStatusDB) })),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "risk", "attempt-dossier"],
  aliases: [PAYMENT_ATTEMPT_DOSSIER_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "payments",
  subCategory: "Providers",
  tags: ["title", "assessment", "providerAttempts"],
  icon: "shield",
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE],
  ui: { kind: "dashboard", job: "get-paid", scope: "platform" },
  fields: customWidgetObject({
    render: widget,
    usage: { request: "data", response: true },
    children: {
      userId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "userId",
        includeInCacheKey: true,
        schema: z.uuid(),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "page",
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(1).max(1_000_000).default(1),
      }),
      signupNetwork: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "userId",
        schema: networkSchema.optional(),
      }),
      targetUserId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "userId",
        schema: z.uuid(),
      }),
      accountDeleted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "account",
        schema: z.boolean().default(false),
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
      report: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "providerAttempts",
        schema: attemptReportSchema.optional(),
      }),
      payments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "payments",
        schema: z.array(paymentSchema),
      }),
      block: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "block",
        schema: z
          .object({
            blocked: z.boolean(),
            reason: blockReasonSchema.nullable(),
            decidedAt: z.iso.datetime(),
          })
          .nullable(),
      }),
      relatedUserIds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "related",
        schema: z.array(z.uuid()),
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
      default: { userId: "00000000-0000-4000-8000-000000000001", page: 1 },
    },
    responses: {
      default: {
        targetUserId: "00000000-0000-4000-8000-000000000001",
        accountDeleted: false,
        currentPage: 1,
        signupNetwork: {
          kind: "unknown",
          operator: null,
          asn: null,
          hosting: false,
        },
        hasMore: false,
        block: null,
        relatedUserIds: [],
        payments: [],
      },
    },
  },
});

export type DossierRequest = typeof GET.types.RequestOutput;
export type DossierResponse = typeof GET.types.ResponseOutput;

export default { GET };
