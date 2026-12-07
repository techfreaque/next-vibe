/**
 * Definition pieces shared by the payment terms endpoints: error types,
 * platform roles (company roles are checked in the repositories), the
 * instalment line schema and the term summary in responses.
 */

import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

export const paymentTermsAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const paymentTermsErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title",
    description: "errors.validation.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title",
    description: "errors.network.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title",
    description: "errors.unauthorized.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title",
    description: "errors.forbidden.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title",
    description: "errors.notFound.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title",
    description: "errors.unknown.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title",
    description: "errors.unsavedChanges.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title",
    description: "errors.conflict.description",
  },
} as const;

/** One instalment: share in percent, days after the document date. */
export const termLineSchema = z.object({
  percent: z.coerce.number().min(0.0001).max(100),
  days: z.coerce.number().int().min(0).max(3650),
  endOfMonth: z.boolean().default(false),
  discountPercent: z.coerce.number().min(0).max(100).nullable().optional(),
  discountDays: z.coerce.number().int().min(0).max(3650).nullable().optional(),
});

export const termLinesField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.lines.label" as const,
  description: "fields.lines.description" as const,
  schema: z.array(termLineSchema).min(1).max(12),
});

export const termLinesOptionalField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.lines.label" as const,
  description: "fields.lines.description" as const,
  schema: z.array(termLineSchema).min(1).max(12).optional(),
});

export const termNoteField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXTAREA,
  label: "fields.note.label" as const,
  description: "fields.note.description" as const,
  placeholder: "fields.note.placeholder" as const,
  columns: 12,
  schema: z.string().trim().max(500).optional(),
});

const storedLineSchema = z.object({
  percent: z.number(),
  days: z.number().int(),
  endOfMonth: z.boolean(),
  discountPercent: z.number().nullable(),
  discountDays: z.number().int().nullable(),
});

export const termSummaryChildren = {
  id: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.id" as const,
    hidden: true,
    schema: z.uuid(),
  }),
  companyId: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.companyId.label" as const,
    hidden: true,
    schema: z.uuid(),
  }),
  name: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.name" as const,
    schema: z.string(),
  }),
  summary: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.summary" as const,
    schema: z.string(),
  }),
  note: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.note" as const,
    hidden: true,
    schema: z.string().nullable(),
  }),
  isDefault: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.isDefault" as const,
    schema: z.boolean(),
  }),
  isActive: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.isActive" as const,
    hidden: true,
    schema: z.boolean(),
  }),
  lines: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.lineCount" as const,
    hidden: true,
    schema: z.array(storedLineSchema),
  }),
} as const;

export const termSummaryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.STACKED,
  usage: { response: true },
  children: termSummaryChildren,
});

export const PAYMENT_TERMS_EXAMPLE_IDS = {
  company: "123e4567-e89b-12d3-a456-426614174000",
  term: "923e4567-e89b-12d3-a456-426614174001",
} as const;

export const exampleTermSummary = {
  id: PAYMENT_TERMS_EXAMPLE_IDS.term,
  companyId: PAYMENT_TERMS_EXAMPLE_IDS.company,
  name: "30 days net, 2% within 10 days",
  summary: "100% in 30 days, 2% off within 10 days",
  note: null,
  isDefault: true,
  isActive: true,
  lines: [
    {
      percent: 100,
      days: 30,
      endOfMonth: false,
      discountPercent: 2,
      discountDays: 10,
    },
  ],
};
