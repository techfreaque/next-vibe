/**
 * Supplier invoice upload
 * POST: read a supplier's PDF invoice, save it as a draft bill with the PDF as
 * its stored original, and suggest the bank payment that settled it.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  MAX_ORIGINAL_BASE64_LENGTH,
  MAX_ORIGINAL_BYTES,
} from "@/finance/document-archive/limits";

import {
  BankMatchKindDB,
  UploadIssueDB,
  UploadMissingFieldDB,
  UploadOutcomeDB,
} from "./enum";
import { scopedTranslation } from "./i18n";

const UploadWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SupplierInvoiceUploadWidget })),
);

const amount = z
  .string()
  .trim()
  .regex(/^\d{1,8}(?:\.\d{1,4})?$/);

const exampleIds = {
  company: "123e4567-e89b-12d3-a456-426614174400",
  vendor: "223e4567-e89b-12d3-a456-426614174400",
  bill: "323e4567-e89b-12d3-a456-426614174400",
  line: "423e4567-e89b-12d3-a456-426614174400",
  original: "523e4567-e89b-12d3-a456-426614174400",
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "supplier-evidence", "upload"],
  aliases: ["supplier-invoice-upload"],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  category: "finance",
  subCategory: "Finance: Suppliers",
  icon: "upload",
  tags: ["tags.finance", "tags.suppliers"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],
  ui: { kind: "action", recordOf: "bill", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: UploadWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId.label",
        description: "fields.companyId.description",
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      vendorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.vendorId.label",
        description: "fields.vendorId.description",
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/purchasing/vendor/list/definition")).default.GET,
        labelField: "name",
      }),
      file: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.FILE,
        label: "fields.file.label",
        description: "fields.file.description",
        accept: ".pdf,application/pdf",
        maxSize: MAX_ORIGINAL_BYTES,
        schema: z.string().min(1).max(MAX_ORIGINAL_BASE64_LENGTH),
      }),
      filename: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.filename.label",
        description: "fields.filename.description",
        schema: z.string().trim().min(1).max(145).optional(),
      }),
      debitAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.debitAccountId.label",
        description: "fields.debitAccountId.description",
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      reference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.reference.label",
        description: "fields.reference.description",
        schema: z.string().trim().min(1).max(150).optional(),
      }),
      date: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.date.label",
        description: "fields.date.description",
        schema: z.iso.date().optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency.label",
        description: "fields.currency.description",
        schema: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),
      grossAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.grossAmount.label",
        description: "fields.grossAmount.description",
        schema: amount.optional(),
      }),
      taxAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.taxAmount.label",
        description: "fields.taxAmount.description",
        schema: amount.optional(),
      }),
      bankDraftBillId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.bankDraftBillId.label",
        description: "fields.bankDraftBillId.description",
        hidden: true,
        schema: z.uuid().optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.dryRun.label",
        description: "fields.dryRun.description",
        schema: z.boolean().default(true),
      }),

      outcome: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.outcome",
        schema: z.enum(UploadOutcomeDB),
      }),
      extracted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.extracted",
        schema: z.object({
          reference: z.string().nullable(),
          date: z.string().nullable(),
          currency: z.string().nullable(),
          grossAmount: z.string().nullable(),
          taxAmount: z.string().nullable(),
          debitAccountId: z.uuid().nullable(),
        }),
      }),
      issue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.issue",
        schema: z.enum(UploadIssueDB).nullable(),
      }),
      missing: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.missing",
        schema: z.array(z.enum(UploadMissingFieldDB)),
      }),
      billId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.billId",
        schema: z.uuid().nullable(),
      }),
      archivedOriginalId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.archivedOriginalId",
        schema: z.uuid().nullable(),
      }),
      bankMatches: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.bankMatches",
        schema: z.array(
          z.object({
            lineId: z.uuid(),
            billId: z.uuid().nullable(),
            kind: z.enum(BankMatchKindDB),
            bookedDate: z.string(),
            amount: z.string(),
            currency: z.string(),
            counterparty: z.string().nullable(),
            description: z.string().nullable(),
            dayDistance: z.number().int(),
          }),
        ),
      }),
    },
  }),
  errorTypes: {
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
  },
  successTypes: { title: "success.title", description: "success.description" },
  examples: {
    requests: {
      default: {
        companyId: exampleIds.company,
        vendorId: exampleIds.vendor,
        file: "JVBERi0xLjQK",
        filename: "invoice.pdf",
        dryRun: true,
      },
    },
    responses: {
      default: {
        outcome: "enums.outcome.preview",
        extracted: {
          reference: "INV-2026-104",
          date: "2026-11-30",
          currency: "EUR",
          grossAmount: "119.00",
          taxAmount: "19.00",
          debitAccountId: null,
        },
        issue: null,
        missing: [],
        billId: null,
        archivedOriginalId: null,
        bankMatches: [
          {
            lineId: exampleIds.line,
            billId: null,
            kind: "enums.matchKind.exact",
            bookedDate: "2026-12-02",
            amount: "-119.0000",
            currency: "EUR",
            counterparty: "ACME GMBH",
            description: "INV-2026-104",
            dayDistance: 2,
          },
        ],
      },
    },
  },
});

export type SupplierInvoiceUploadInput = typeof POST.types.RequestOutput;
export type SupplierInvoiceUploadOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
