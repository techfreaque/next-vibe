import { dateSchema } from "next-vibe/core/definition/common.schema";
import {
  EndpointErrorTypes,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  CheckoutMode,
  PaymentProvider,
  PaymentProviderOptions,
  PaymentStatus,
  PaymentStatusOptions,
} from "../enum";
import { ProcessorKind, RefundBlock } from "./enum";
import { scopedTranslation } from "./i18n";

export const transactionFields = {
  id: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.id",
    schema: z.uuid(),
  }),
  userId: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.userId",
    schema: z.uuid(),
  }),
  userEmail: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.userEmail",
    schema: z.string(),
  }),
  amount: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.amount",
    schema: z.number(),
  }),
  currency: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.currency",
    schema: z.enum(CurrenciesArr),
  }),
  status: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    label: "response.status",
    options: PaymentStatusOptions,
    schema: z.enum(PaymentStatus),
  }),
  provider: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    label: "response.provider",
    options: PaymentProviderOptions,
    schema: z.enum(PaymentProvider),
  }),
  mode: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.mode",
    schema: z.enum(CheckoutMode),
  }),
  renewal: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.renewal",
    schema: z.boolean(),
  }),
  kind: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.kind",
    schema: z.enum(ProcessorKind).nullable(),
  }),
  refundBlock: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.refundBlock",
    schema: z.enum(RefundBlock).nullable(),
  }),
  providerInvoiceId: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.providerInvoiceId",
    schema: z.string().nullable(),
  }),
  refundQuote: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.refundEligible",
    hidden: true,
    schema: z
      .object({
        amount: z.number(),
        currency: z.string(),
        remainingMinor: z.number(),
        allowsPartial: z.boolean(),
        processingFee: z.number().nullable(),
        feeCurrency: z.string(),
      })
      .nullable()
      .optional(),
  }),
  refundEligible: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.refundEligible",
    schema: z.boolean(),
  }),
  refundedAmount: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.refundedAmount",
    schema: z.number().nullable(),
  }),
  refundedAt: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.refundedAt",
    schema: dateSchema.nullable(),
  }),
  createdAt: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.createdAt",
    schema: dateSchema,
  }),
  updatedAt: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.updatedAt",
    schema: dateSchema,
  }),
};

export const processorErrors = {
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errorTitles.unauthorized",
    description: "errors.unauthorized",
  },
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errorTitles.validation",
    description: "errors.validation",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errorTitles.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errorTitles.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errorTitles.unknown",
    description: "errors.unknown",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errorTitles.conflict",
    description: "errors.conflict",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errorTitles.network",
    description: "errors.network",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errorTitles.notFound",
    description: "errors.notFound",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errorTitles.unsavedChanges",
    description: "errors.unsavedChanges",
  },
} as const;

export const exampleRefundableTransaction = {
  id: "d4f2b541-0f4e-4336-b037-ac7b8913b778",
  userId: "22cca261-5789-4d02-aa9c-26d1b6b986af",
  userEmail: "billing-test@example.com",
  amount: 29,
  currency: "EUR" as const,
  status: PaymentStatus.SUCCEEDED,
  provider: PaymentProvider.STRIPE,
  mode: CheckoutMode.SUBSCRIPTION,
  renewal: true,
  kind: ProcessorKind.RENEWAL,
  providerInvoiceId: "in_audit_eligible",
  refundEligible: true,
  refundBlock: null,
  refundedAmount: null,
  refundedAt: null,
  createdAt: "2026-11-12T09:30:00.000Z",
  updatedAt: "2026-11-12T09:30:00.000Z",
};
