/**
 * What can be filled in on a draft invoice: the same fields for a new invoice
 * and for editing a saved draft.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";
import { lineShapeInput } from "@/finance/line-shape";
import { VatTreatment, VatTreatmentDB } from "@/tax/compliance/enum";

import { scopedTranslation } from "../create/i18n";

export const invoiceDraftFields = {
  partnerId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "partnerId.label" as const,
    description: "partnerId.description" as const,
    columns: 12,
    schema: z.uuid().optional(),
    listEndpoint: async () =>
      (await import("@/contacts/partner/list/definition")).default.GET,
    labelField: "name",
  }),

  paymentTermsId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "paymentTermsId.label" as const,
    description: "paymentTermsId.description" as const,
    columns: 12,
    schema: z.uuid().optional(),
    listEndpoint: async () =>
      (await import("@/payment/payment-terms/list/definition")).default.GET,
    labelField: "name",
  }),

  customerId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "customerId.label" as const,
    description: "customerId.description" as const,
    columns: 12,
    schema: z.uuid().optional(),
    listEndpoint: async () =>
      (await import("@/users/list/definition")).default.GET,
    labelField: "privateName",
  }),

  dueDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATETIME,
    label: "dueDate.label" as const,
    description: "dueDate.description" as const,
    placeholder: "dueDate.placeholder" as const,
    columns: 6,
    schema: dateSchema.optional(),
  }),

  supplyDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "supplyDate.label" as const,
    description: "supplyDate.description" as const,
    columns: 6,
    schema: accountingDateSchema.optional(),
  }),

  vatTreatment: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "vatTreatment.label" as const,
    description: "vatTreatment.description" as const,
    columns: 6,
    options: [
      {
        value: VatTreatment.DOMESTIC,
        label: "vatTreatment.options.DOMESTIC" as const,
      },
      {
        value: VatTreatment.REVERSE_CHARGE_DOMESTIC,
        label: "vatTreatment.options.REVERSE_CHARGE_DOMESTIC" as const,
      },
      {
        value: VatTreatment.EU_SERVICES_REVERSE_CHARGE,
        label: "vatTreatment.options.EU_SERVICES_REVERSE_CHARGE" as const,
      },
      {
        value: VatTreatment.EU_GOODS_EXEMPT,
        label: "vatTreatment.options.EU_GOODS_EXEMPT" as const,
      },
      {
        value: VatTreatment.EU_TRIANGULAR,
        label: "vatTreatment.options.EU_TRIANGULAR",
      },
      {
        value: VatTreatment.EXPORT_EXEMPT,
        label: "vatTreatment.options.EXPORT_EXEMPT" as const,
      },
      // EU_OSS is left out: a draft only knows the company's own tax rates.
      {
        value: VatTreatment.SERVICES_OUTSIDE_EU,
        label: "vatTreatment.options.SERVICES_OUTSIDE_EU" as const,
      },
      {
        value: VatTreatment.EXEMPT,
        label: "vatTreatment.options.EXEMPT" as const,
      },
    ],
    schema: z.enum(VatTreatmentDB).optional(),
  }),

  currency: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    options: CurrenciesArr.map((value) => ({
      value,
      label: "currency.code",
      labelParams: { code: value },
    })),
    label: "currency.label" as const,
    description: "currency.description" as const,
    placeholder: "currency.placeholder" as const,
    columns: 6,
    schema: z.enum(CurrenciesArr).optional(),
  }),

  notes: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "notes.label" as const,
    description: "notes.description" as const,
    placeholder: "notes.placeholder" as const,
    columns: 12,
    schema: z.string().max(2000).optional().meta({ adminAdvanced: true }),
  }),
};

export const invoiceDraftLineSchema = z.object({
  productId: z.uuid().optional(),
  description: z.string().trim().min(1).max(500),
  quantity: z.number().min(0.0001).max(99_999_999),
  /** Left out on a product: the customer's price list decides on save. */
  unitPrice: z.number().nonnegative().max(99_999_999).optional(),
  taxRate: z.number().min(0).max(1),
  revenueAccountId: z.uuid().optional(),
  dimensionId: z.uuid().optional(),
  ...lineShapeInput,
});

export const invoiceDraftErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "post.errors.validation.title" as const,
    description: "post.errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "post.errors.network.title" as const,
    description: "post.errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "post.errors.unauthorized.title" as const,
    description: "post.errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "post.errors.forbidden.title" as const,
    description: "post.errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "post.errors.notFound.title" as const,
    description: "post.errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "post.errors.server.title" as const,
    description: "post.errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "post.errors.unknown.title" as const,
    description: "post.errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "post.errors.unsavedChanges.title" as const,
    description: "post.errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "post.errors.conflict.title" as const,
    description: "post.errors.conflict.description" as const,
  },
};
