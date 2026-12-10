/**
 * Field definitions shared by the vendor mail sender endpoints: which sender
 * delivers a supplier's bills, which account they debit and whether intake
 * may draft them unattended.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  requestField,
  requestUrlPathParamsField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { VENDOR_MAIL_COST_DOCUMENTS } from "../../mail-cost-documents";
import { scopedTranslation } from "./i18n";

export const vendorMailBindingAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const vendorMailBindingErrorTypes = {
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

export const VENDOR_MAIL_BINDING_EXAMPLE_IDS = {
  company: "123e4567-e89b-12d3-a456-426614174300",
  vendor: "223e4567-e89b-12d3-a456-426614174300",
  account: "323e4567-e89b-12d3-a456-426614174300",
  binding: "423e4567-e89b-12d3-a456-426614174300",
} as const;

export const costDocumentOptions = [
  {
    value: VENDOR_MAIL_COST_DOCUMENTS[0],
    label: "enums.costDocument.prepaidFunding" as const,
  },
  {
    value: VENDOR_MAIL_COST_DOCUMENTS[1],
    label: "enums.costDocument.supplierExpense" as const,
  },
];

const lowerEmail = z
  .email()
  .max(254)
  .transform((address) => address.toLowerCase());

export const vendorMailBindingSchema = z.object({
  id: z.uuid(),
  sender: z.string(),
  recipient: z.string().nullable(),
  debitAccountId: z.uuid(),
  debitAccountName: z.string().nullable(),
  nativeCurrency: z.string().nullable(),
  autoDraft: z.boolean(),
  providerSender: z.string().nullable(),
  providerSubjectPrefix: z.string().nullable(),
  costDocument: z.enum(VENDOR_MAIL_COST_DOCUMENTS).nullable(),
  allowAiReview: z.boolean(),
  isActive: z.boolean(),
});

export type VendorMailBinding = z.output<typeof vendorMailBindingSchema>;

export const vendorIdField = requestUrlPathParamsField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.vendorId.label",
  description: "fields.vendorId.description",
  hidden: true,
  schema: z.uuid(),
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("@/purchasing/vendor/list/definition")).default.GET,
  labelField: "name",
});

/**
 * The vendor's company, passed by the record page so account pickers list only
 * that company's accounts. Optional; when given it must match the vendor.
 */
export const companyContextField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.companyId.label",
  hidden: true,
  schema: z.uuid().optional(),
});

const senderConfig = {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.EMAIL,
  label: "fields.sender.label",
  description: "fields.sender.description",
  placeholder: "fields.sender.placeholder",
  columns: 6,
} as const;

const accountConfig = {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.debitAccountId.label",
  description: "fields.debitAccountId.description",
  placeholder: "fields.debitAccountId.placeholder",
  columns: 6,
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("@/chart-of-accounts/account/list/definition")).default.GET,
  labelField: "name",
} as const;

/** Create: sender and account are required. */
export const senderRequiredField = requestField(scopedTranslation, {
  ...senderConfig,
  schema: lowerEmail,
});
export const accountRequiredField = requestField(scopedTranslation, {
  ...accountConfig,
  schema: z.uuid(),
});

/** Edit: every field is optional, only sent values change. */
export const senderOptionalField = requestField(scopedTranslation, {
  ...senderConfig,
  schema: lowerEmail.optional(),
});
export const accountOptionalField = requestField(scopedTranslation, {
  ...accountConfig,
  schema: z.uuid().optional(),
});

export const recipientField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.EMAIL,
  label: "fields.recipient.label",
  description: "fields.recipient.description",
  placeholder: "fields.recipient.placeholder",
  columns: 6,
  schema: lowerEmail.nullable().optional(),
});

export const nativeCurrencyField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.CURRENCY_SELECT,
  label: "fields.nativeCurrency.label",
  description: "fields.nativeCurrency.description",
  placeholder: "fields.nativeCurrency.placeholder",
  columns: 6,
  schema: z
    .string()
    .regex(/^[A-Z]{3}$/)
    .nullable()
    .optional(),
});

export const costDocumentField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.SELECT,
  label: "fields.costDocument.label",
  description: "fields.costDocument.description",
  placeholder: "fields.costDocument.placeholder",
  columns: 6,
  options: costDocumentOptions,
  schema: z.enum(VENDOR_MAIL_COST_DOCUMENTS).nullable().optional(),
});

export const autoDraftField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.BOOLEAN,
  label: "fields.autoDraft.label",
  description: "fields.autoDraft.description",
  columns: 12,
  schema: z.boolean().optional(),
});

export const providerSenderField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.EMAIL,
  label: "fields.providerSender.label",
  description: "fields.providerSender.description",
  placeholder: "fields.providerSender.placeholder",
  columns: 6,
  schema: lowerEmail.nullable().optional(),
});

export const providerSubjectPrefixField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.providerSubjectPrefix.label",
  description: "fields.providerSubjectPrefix.description",
  placeholder: "fields.providerSubjectPrefix.placeholder",
  columns: 6,
  schema: z.string().trim().min(4).max(100).nullable().optional(),
});

export const allowAiReviewField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.BOOLEAN,
  label: "fields.allowAiReview.label",
  description: "fields.allowAiReview.description",
  columns: 12,
  schema: z.boolean().optional(),
});

export const isActiveField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.BOOLEAN,
  label: "fields.isActive.label",
  description: "fields.isActive.description",
  columns: 12,
  schema: z.boolean().optional(),
});
