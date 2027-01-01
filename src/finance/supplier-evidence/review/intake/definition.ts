import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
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

import { MAX_ORIGINAL_BASE64_LENGTH } from "@/finance/document-archive/limits";
import { MAX_INBOUND_UBL_BYTES } from "@/finance/e-invoice/inbound-ubl";

import {
  ReviewDocumentType,
  ReviewDocumentTypeDB,
  ReviewDocumentTypeOptions,
  reviewEndpointErrors,
  reviewExtractedLineSchema,
  reviewItemDtoSchema,
  ReviewSourceChannel,
  ReviewSourceChannelDB,
  ReviewSourceChannelOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const ReviewIntakeWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ReviewIntakeWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "supplier-evidence", "review", "intake"],
  aliases: ["supplier-document-review-intake"],
  title: "intake.title",
  titleShort: "intake.titleShort",
  description: "intake.description",
  category: "finance",
  subCategory: "Finance: Suppliers",
  icon: "upload",
  tags: ["tags.finance", "tags.suppliers", "tags.review", "tags.ubl"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],
  ui: { kind: "action", recordOf: "supplier-document", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshReviewDocuments } = await import("../shared/refresh");
        await refreshReviewDocuments(data.logger);
      },
    },
  },
  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: ReviewIntakeWidgetLazy,
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId",
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      sourceChannel: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.sourceChannel",
        options: ReviewSourceChannelOptions,
        schema: z.enum(ReviewSourceChannelDB).optional(),
      }),
      documentType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.documentType",
        options: ReviewDocumentTypeOptions,
        schema: z.enum(ReviewDocumentTypeDB).optional(),
      }),
      sourceFilename: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.sourceFilename",
        schema: z.string().trim().max(255).optional(),
      }),
      sourceMimeType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.sourceMimeType",
        schema: z.string().trim().max(120).optional(),
      }),
      file: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "intake.chooseFile",
        description: "intake.fileHint",
        hidden: true,
        schema: z.string().max(MAX_ORIGINAL_BASE64_LENGTH).optional(),
      }),
      mailUid: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "intake.fromMail",
        hidden: true,
        schema: z.coerce.number().int().positive().optional(),
      }),
      mailUidValidity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "intake.fromMail",
        hidden: true,
        schema: z.coerce.number().int().positive().optional(),
      }),
      mailPartId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "intake.fromMail",
        hidden: true,
        schema: z.string().min(1).max(64).optional(),
      }),
      ublXml: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.ublXml",
        placeholder: "fields.ublXmlPlaceholder",
        schema: z.string().max(MAX_INBOUND_UBL_BYTES).optional(),
      }),
      supplierName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.supplierName",
        schema: z.string().trim().max(255).optional(),
      }),
      supplierVatNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.supplierVatNumber",
        schema: z.string().trim().max(64).optional(),
      }),
      supplierRegistrationNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.supplierRegistrationNumber",
        schema: z.string().trim().max(64).optional(),
      }),
      supplierIban: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.supplierIban",
        schema: z.string().trim().max(64).optional(),
      }),
      buyerVatNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.supplierVatNumber",
        hidden: true,
        schema: z.string().trim().max(64).optional(),
      }),
      documentNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.documentNumber",
        schema: z.string().trim().max(120).optional(),
      }),
      issueDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.issueDate",
        placeholder: "fields.datePlaceholder",
        schema: z.iso.date().optional(),
      }),
      dueDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.dueDate",
        placeholder: "fields.datePlaceholder",
        schema: z.iso.date().optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency",
        schema: z.string().trim().min(3).max(8).optional(),
      }),
      subtotal: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.subtotal",
        schema: z.coerce.number().finite().optional(),
      }),
      taxAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.taxAmount",
        schema: z.coerce.number().finite().optional(),
      }),
      totalAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.totalAmount",
        schema: z.coerce.number().finite().optional(),
      }),
      extractedLines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "fields.extractedLines",
        schema: z
          .union([
            z.array(reviewExtractedLineSchema).max(500),
            z.string().max(100_000),
          ])
          .optional(),
      }),
      rawConfidenceHints: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "fields.rawConfidenceHints",
        schema: z
          .union([
            z.record(z.string(), z.number().min(0).max(1)),
            z.string().max(16_000),
          ])
          .optional(),
      }),
      forceDuplicate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.forceDuplicate",
        schema: z.boolean().default(false),
      }),
      item: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "intake.title",
        schema: reviewItemDtoSchema,
      }),
      reused: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "intake.title",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: reviewEndpointErrors,
  successTypes: {
    title: "intake.success.title",
    description: "intake.success.description",
  },
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        sourceChannel: ReviewSourceChannel.MANUAL_INTAKE,
        documentType: ReviewDocumentType.INVOICE,
        supplierName: "Acme Hosting s.r.o.",
        documentNumber: "INV-2026-001",
        issueDate: "2026-12-01",
        currency: "EUR",
        subtotal: 100,
        taxAmount: 23,
        totalAmount: 123,
        forceDuplicate: false,
      },
    },
    responses: {
      default: {
        reused: false,
        item: {
          id: "00000000-0000-4000-8000-000000000010",
          companyId: "00000000-0000-4000-8000-000000000001",
          sourceChannel: ReviewSourceChannel.MANUAL_INTAKE,
          status: "PENDING_REVIEW",
          documentType: ReviewDocumentType.INVOICE,
          sourceFilename: null,
          sourceMimeType: null,
          sourceSha256:
            "0000000000000000000000000000000000000000000000000000000000000000",
          rawPayloadText: null,
          supplierName: "Acme Hosting s.r.o.",
          supplierVatNumber: null,
          supplierRegistrationNumber: null,
          supplierIban: null,
          matchedVendorId: null,
          documentNumber: "INV-2026-001",
          issueDate: "2026-12-01",
          dueDate: null,
          currency: "EUR",
          subtotal: "100.00",
          taxAmount: "23.00",
          totalAmount: "123.00",
          extractedLines: [],
          fieldConfidences: {},
          overallConfidence: "0.750",
          uncertaintyReasons: ["unresolved_supplier", "missing_lines"],
          duplicateCandidateBillIds: [],
          correctionHistory: [],
          createdBillId: null,
          resolutionNote: null,
          resolvedByUserId: null,
          resolvedAt: null,
          submittedByUserId: "00000000-0000-4000-8000-000000000002",
          revision: 1,
          createdAt: "2026-12-01T10:00:00.000Z",
          updatedAt: "2026-12-01T10:00:00.000Z",
        },
      },
    },
  },
});

export type ReviewIntakeRequestOutput = typeof POST.types.RequestOutput;
export type ReviewIntakeResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
