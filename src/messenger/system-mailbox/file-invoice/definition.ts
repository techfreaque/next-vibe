/**
 * Platform Mailbox - File PDF attachment as supplier invoice
 * POST: fetch a PDF attachment of one INBOX message by UID + partId and pass it
 * through the existing supplier-invoice-upload flow (parsing, SHA-256 dedupe,
 * bank payment matching, draft bill + archived original).
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  BankMatchKindDB,
  UploadIssueDB,
  UploadMissingFieldDB,
  UploadOutcomeDB,
} from "@/finance/supplier-evidence/upload/enum";

import { systemMailboxErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";
import { imapUidSchema, uidValidityField } from "../mail-fields";

const FileInvoiceWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SystemMailFileInvoiceWidget })),
);

const amount = z
  .string()
  .trim()
  .regex(/^\d{1,8}(?:\.\d{1,4})?$/);

const exampleIds = {
  company: "123e4567-e89b-12d3-a456-426614174400",
  vendor: "223e4567-e89b-12d3-a456-426614174400",
  line: "423e4567-e89b-12d3-a456-426614174400",
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["messenger", "system-mailbox", "file-invoice"],
  aliases: ["mail-file-invoice", "system-mail-file-invoice"] as const,
  title: "ops.fileInvoice.title",
  titleShort: "ops.fileInvoice.titleShort",
  description: "ops.fileInvoice.description",
  category: "finance",
  subCategory: "Finance: Suppliers",
  icon: "file-text",
  tags: ["tag" as const],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  options: { formOptions: { persistForm: false } },

  fields: customWidgetObject({
    render: FileInvoiceWidget,
    usage: { request: "data", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { request: "data", response: true },
      }),
      messageUid: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "message.fields.uid.label",
        description: "message.fields.uid.description",
        schema: imapUidSchema,
      }),
      uidValidity: uidValidityField,
      partId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "ops.fileInvoice.fields.partId.label",
        description: "ops.fileInvoice.fields.partId.description",
        placeholder: "ops.fileInvoice.fields.partId.placeholder",
        schema: z.string().trim().min(1).max(64),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "ops.fileInvoice.fields.companyId.label",
        description: "ops.fileInvoice.fields.companyId.description",
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      vendorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "ops.fileInvoice.fields.vendorId.label",
        description: "ops.fileInvoice.fields.vendorId.description",
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/purchasing/vendor/list/definition")).default.GET,
        labelField: "name",
      }),
      filename: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "ops.fileInvoice.fields.filename.label",
        description: "ops.fileInvoice.fields.filename.description",
        schema: z.string().trim().min(1).max(145).optional(),
      }),
      debitAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "ops.fileInvoice.fields.debitAccountId.label",
        description: "ops.fileInvoice.fields.debitAccountId.description",
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      reference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "ops.fileInvoice.fields.reference.label",
        description: "ops.fileInvoice.fields.reference.description",
        schema: z.string().trim().min(1).max(150).optional(),
      }),
      date: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "ops.fileInvoice.fields.date.label",
        description: "ops.fileInvoice.fields.date.description",
        schema: z.iso.date().optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "ops.fileInvoice.fields.currency.label",
        description: "ops.fileInvoice.fields.currency.description",
        schema: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),
      grossAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "ops.fileInvoice.fields.grossAmount.label",
        description: "ops.fileInvoice.fields.grossAmount.description",
        schema: amount.optional(),
      }),
      taxAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "ops.fileInvoice.fields.taxAmount.label",
        description: "ops.fileInvoice.fields.taxAmount.description",
        schema: amount.optional(),
      }),
      bankDraftBillId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "ops.fileInvoice.fields.bankDraftBillId.label",
        description: "ops.fileInvoice.fields.bankDraftBillId.description",
        hidden: true,
        schema: z.uuid().optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "ops.fileInvoice.fields.dryRun.label",
        description: "ops.fileInvoice.fields.dryRun.description",
        schema: z.boolean().default(true),
      }),

      attachmentPartId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.attachments.partId",
        schema: z.string(),
      }),
      storedFilename: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.attachments.filename",
        schema: z.string(),
      }),
      mimeType: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.attachments.mimeType",
        schema: z.string(),
      }),
      size: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.attachments.size",
        schema: z.number(),
      }),
      documentSha256: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.fileInvoice.response.documentSha256",
        schema: z.string(),
      }),
      outcome: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.fileInvoice.response.outcome",
        schema: z.enum(UploadOutcomeDB),
      }),
      extracted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.fileInvoice.response.extracted",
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
        label: "ops.fileInvoice.response.issue",
        schema: z.enum(UploadIssueDB).nullable(),
      }),
      missing: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.fileInvoice.response.missing",
        schema: z.array(z.enum(UploadMissingFieldDB)),
      }),
      billId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.fileInvoice.response.billId",
        schema: z.uuid().nullable(),
      }),
      archivedOriginalId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.fileInvoice.response.archivedOriginalId",
        schema: z.uuid().nullable(),
      }),
      bankMatches: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.fileInvoice.response.bankMatches",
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

  errorTypes: systemMailboxErrorTypes,
  successTypes: {
    title: "ops.fileInvoice.success.title",
    description: "ops.fileInvoice.success.description",
  },

  examples: {
    requests: {
      default: {
        messageUid: 42,
        uidValidity: 12345,
        partId: "2",
        companyId: exampleIds.company,
        vendorId: exampleIds.vendor,
        dryRun: true,
      },
    },
    responses: {
      default: {
        attachmentPartId: "2",
        storedFilename: "invoice.pdf",
        mimeType: "application/pdf",
        size: 24576,
        documentSha256:
          "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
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

export type SystemMailFileInvoiceInput = typeof POST.types.RequestOutput;
export type SystemMailFileInvoiceOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
