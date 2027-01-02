/**
 * What can be filled in on a draft quote: the same fields for a new quote and
 * for editing a saved draft.
 */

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

import { scopedTranslation } from "../create/i18n";

export const estimateDraftLineSchema = z
  .object({
    description: z.string().min(1).max(500),
    productId: z.string().uuid().optional(),
    quantity: z.coerce.number().positive().default(1),
    /** Left out on a product line: the price list decides. */
    unitPrice: z
      .union([z.number(), z.string().trim().min(1)])
      .transform((value) => Number(value))
      .pipe(z.number().nonnegative())
      .optional(),
    taxRate: z.coerce.number().min(0).max(1).default(0),
    sortOrder: z.coerce.number().int().nonnegative().optional(),
    ...lineShapeInput,
  })
  .refine(
    ({ productId, unitPrice }) =>
      productId !== undefined || unitPrice !== undefined,
    {
      path: ["unitPrice"],
    },
  );

export const estimateDraftFields = {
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

  customerId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "customerId.label" as const,
    description: "customerId.description" as const,
    columns: 6,
    schema: z.uuid().optional(),
    listEndpoint: async () =>
      (await import("@/users/list/definition")).default.GET,
    labelField: "privateName",
  }),

  customerEmail: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "customerEmail.label" as const,
    description: "customerEmail.description" as const,
    placeholder: "customerEmail.placeholder" as const,
    columns: 6,
    schema: z.email().optional(),
  }),

  customerName: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "customerName.label" as const,
    description: "customerName.description" as const,
    placeholder: "customerName.placeholder" as const,
    columns: 6,
    schema: z.string().max(200).optional(),
  }),

  projectId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "projectId.label" as const,
    description: "projectId.description" as const,
    columns: 6,
    schema: z.uuid().optional(),
    listEndpoint: async () =>
      (await import("@/projects/project/list/definition")).default.GET,
    labelField: "name",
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

  validUntil: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "validUntil.label" as const,
    description: "validUntil.description" as const,
    placeholder: "validUntil.placeholder" as const,
    columns: 6,
    schema: accountingDateSchema.optional(),
  }),

  title: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "title.label" as const,
    description: "title.description" as const,
    placeholder: "title.placeholder" as const,
    columns: 12,
    schema: z.string().max(300).optional(),
  }),

  notes: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "notes.label" as const,
    description: "notes.description" as const,
    placeholder: "notes.placeholder" as const,
    columns: 12,
    schema: z.string().max(2000).optional(),
  }),

  terms: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "terms.label" as const,
    description: "terms.description" as const,
    placeholder: "terms.placeholder" as const,
    columns: 12,
    schema: z.string().max(2000).optional(),
  }),
};

export const estimateDraftErrorTypes = {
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
} as const;
