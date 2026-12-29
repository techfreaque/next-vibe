/**
 * Definition pieces shared by the attachment endpoints: the platform roles
 * that may open the Documents app (company roles are checked in the
 * repositories), the nine error types, common fields and example ids.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  AttachmentRecordType,
  AttachmentRecordTypeDB,
  AttachmentRecordTypeOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { MAX_FOLDER_LENGTH } from "./limits";

export const attachmentAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const attachmentErrorTypes = {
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

export const companyIdField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
  label: "fields.companyId.label" as const,
  description: "fields.companyId.description" as const,
  schema: z.uuid(),
  includeInCacheKey: true,
});

export const folderField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "filing.folder" as const,
  description: "filing.folderHelp" as const,
  schema: z.string().trim().max(MAX_FOLDER_LENGTH).optional(),
});

export const recordTypeSchema = z.enum(AttachmentRecordTypeDB);

export const recordTypeField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.SELECT,
  label: "fields.recordType.label" as const,
  description: "fields.recordType.description" as const,
  options: AttachmentRecordTypeOptions,
  schema: recordTypeSchema,
  includeInCacheKey: true,
});

export const recordIdField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.UUID,
  label: "fields.recordId.label" as const,
  description: "fields.recordId.description" as const,
  schema: z.uuid(),
  includeInCacheKey: true,
});

/**
 * Record pickers for an upload started outside a record (the Documents app):
 * the owner picks the invoice, order or contact by its number or name from
 * that record's own list. Bank lines and expense reports have no picker list;
 * their files are attached on their own page.
 */
export const attachmentRecordPickers = {
  [AttachmentRecordType.INVOICE]: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/payment/invoice/list/definition")).default.GET,
    labelField: "invoiceNumber",
    label: AttachmentRecordType.INVOICE,
    description: "fields.recordId.description" as const,
    schema: z.uuid(),
  }),
  [AttachmentRecordType.ESTIMATE]: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/payment/estimate/list/definition")).default.GET,
    labelField: "estimateNumber",
    label: AttachmentRecordType.ESTIMATE,
    description: "fields.recordId.description" as const,
    schema: z.uuid(),
  }),
  [AttachmentRecordType.BILL]: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/payment/bill/list/definition")).default.GET,
    labelField: "billNumber",
    label: AttachmentRecordType.BILL,
    description: "fields.recordId.description" as const,
    schema: z.uuid(),
  }),
  [AttachmentRecordType.SALES_ORDER]: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/sales/order/list/definition")).default.GET,
    labelField: "orderNumber",
    label: AttachmentRecordType.SALES_ORDER,
    description: "fields.recordId.description" as const,
    schema: z.uuid(),
  }),
  [AttachmentRecordType.PURCHASE_ORDER]: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/purchasing/order/list/definition")).default.GET,
    labelField: "poNumber",
    label: AttachmentRecordType.PURCHASE_ORDER,
    description: "fields.recordId.description" as const,
    schema: z.uuid(),
  }),
  [AttachmentRecordType.JOURNAL_ENTRY]: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/chart-of-accounts/journal/list/definition")).default.GET,
    labelField: "entryNumber",
    label: AttachmentRecordType.JOURNAL_ENTRY,
    description: "fields.recordId.description" as const,
    schema: z.uuid(),
  }),
  [AttachmentRecordType.PRODUCT]: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/products/catalog/list/definition")).default.GET,
    labelField: "name",
    label: AttachmentRecordType.PRODUCT,
    description: "fields.recordId.description" as const,
    schema: z.uuid(),
  }),
  [AttachmentRecordType.CONTACT]: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/contacts/partner/list/definition")).default.GET,
    labelField: "name",
    label: AttachmentRecordType.CONTACT,
    description: "fields.recordId.description" as const,
    schema: z.uuid(),
  }),
};

export type PickableRecordType = keyof typeof attachmentRecordPickers;

export function isPickableRecordType(
  value: string | undefined,
): value is PickableRecordType {
  return value !== undefined && Object.hasOwn(attachmentRecordPickers, value);
}

export const ATTACHMENT_EXAMPLE_IDS = {
  company: "00000000-0000-4000-8000-0000000000d1",
  record: "00000000-0000-4000-8000-0000000000d2",
  attachment: "00000000-0000-4000-8000-0000000000d3",
  user: "00000000-0000-4000-8000-0000000000d4",
} as const;

export const EXAMPLE_PDF_BASE64 = "JVBERi0xLjQKJeLjz9MK";
export const EXAMPLE_PDF_SHA256 =
  "0f343b0931126a20f133d67c2b018a3b5b8c1f5b6f2d5b6c1a2d3e4f5a6b7c8d";
export const EXAMPLE_RECORD_TYPE = AttachmentRecordType.SALES_ORDER;
