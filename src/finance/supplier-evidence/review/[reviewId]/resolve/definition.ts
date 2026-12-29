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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ReviewDocumentType,
  ReviewDocumentTypeDB,
  ReviewDocumentTypeOptions,
  reviewEndpointErrors,
  reviewExtractedLineSchema,
  reviewItemDtoSchema,
  ReviewResolveAction,
  ReviewResolveActionDB,
  ReviewResolveActionOptions,
  ReviewSourceChannel,
  ReviewStatus,
} from "../../enum";
import { scopedTranslation } from "../../i18n";

const ReviewDocumentWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ReviewDocumentWidget })),
);

const ReviewCheckFormLazy = lazyWidget(() =>
  import("./form").then((m) => ({ default: m.ReviewCheckForm })),
);

const exampleItem = {
  id: "00000000-0000-4000-8000-000000000010",
  companyId: "00000000-0000-4000-8000-000000000001",
  sourceChannel: ReviewSourceChannel.UBL_XML,
  status: ReviewStatus.PENDING_REVIEW,
  documentType: ReviewDocumentType.INVOICE,
  sourceFilename: "inv-2026-0042.xml",
  sourceMimeType: "application/xml",
  sourceSha256:
    "0000000000000000000000000000000000000000000000000000000000000000",
  rawPayloadText: null,
  supplierName: "Tatra Ledger s.r.o.",
  supplierVatNumber: "SK2020123456",
  supplierRegistrationNumber: "35757442",
  supplierIban: "SK3112000000198742637541",
  matchedVendorId: null,
  documentNumber: "INV-2026-0042",
  issueDate: "2026-11-20",
  dueDate: "2026-12-04",
  currency: "EUR",
  subtotal: "229.97",
  taxAmount: "52.89",
  totalAmount: "282.86",
  extractedLines: [],
  fieldConfidences: {},
  overallConfidence: "0.940",
  uncertaintyReasons: ["unresolved_supplier"],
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
};

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "supplier-evidence", "review", "[reviewId]", "resolve"],
  aliases: ["supplier-document-review-detail"],
  title: "resolve.documentTitle",
  titleShort: "resolve.documentTitleShort",
  description: "resolve.documentDescription",
  category: "finance",
  subCategory: "Finance: Suppliers",
  icon: "file-text",
  tags: ["tags.finance", "tags.suppliers", "tags.review", "tags.ubl"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],
  ui: { kind: "record", recordOf: "supplier-document", scope: "company" },
  fields: customWidgetObject({
    usage: { request: "data&urlPathParams", response: true },
    render: ReviewDocumentWidgetLazy,
    children: {
      reviewId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.reviewId",
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId",
        schema: z.uuid(),
        includeInCacheKey: true,
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      item: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "resolve.title",
        schema: reviewItemDtoSchema,
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "resolve.title",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: reviewEndpointErrors,
  successTypes: {
    title: "resolve.title",
    description: "resolve.description",
  },
  examples: {
    urlPathParams: {
      default: { reviewId: "00000000-0000-4000-8000-000000000010" },
    },
    requests: {
      default: { companyId: "00000000-0000-4000-8000-000000000001" },
    },
    responses: {
      default: {
        item: exampleItem,
        canManage: true,
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "supplier-evidence", "review", "[reviewId]", "resolve"],
  aliases: ["supplier-document-review-resolve"],
  title: "resolve.title",
  titleShort: "resolve.titleShort",
  description: "resolve.description",
  category: "finance",
  subCategory: "Finance: Suppliers",
  icon: "check-circle",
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
        const { refreshReviewDocuments } = await import("../../shared/refresh");
        await refreshReviewDocuments(data.logger);
      },
    },
  },
  fields: customWidgetObject({
    usage: { request: "data&urlPathParams", response: true },
    render: ReviewCheckFormLazy,
    children: {
      reviewId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.reviewId",
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId",
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action",
        options: ReviewResolveActionOptions,
        schema: z
          .enum(ReviewResolveActionDB)
          .default(ReviewResolveAction.SAVE_CORRECTIONS),
      }),
      expectedRevision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.expectedRevision",
        hidden: true,
        schema: z.coerce.number().int().positive().optional(),
      }),
      documentType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.documentType",
        options: ReviewDocumentTypeOptions,
        schema: z.enum(ReviewDocumentTypeDB).optional(),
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
      matchedVendorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.matchedVendorId",
        hidden: true,
        schema: z.uuid().nullable().optional(),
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
        schema: z.iso.date().nullable().optional(),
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
      correctionReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.correctionReason",
        schema: z.string().trim().max(500).optional(),
      }),
      resolutionNote: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.resolutionNote",
        description: "resolve.noteHint",
        schema: z.string().trim().max(1000).optional(),
      }),
      item: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "resolve.title",
        schema: reviewItemDtoSchema,
      }),
      createdBillId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "resolve.openCreatedBill",
        schema: z.uuid().nullable(),
      }),
      archivedOriginalId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "resolve.originalPayloadSection",
        schema: z.uuid().nullable(),
      }),
    },
  }),
  errorTypes: reviewEndpointErrors,
  successTypes: {
    title: "resolve.success.title",
    description: "resolve.success.description",
  },
  examples: {
    urlPathParams: {
      default: { reviewId: "00000000-0000-4000-8000-000000000010" },
    },
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        action: ReviewResolveAction.APPROVE_TO_DRAFT,
        expectedRevision: 1,
        resolutionNote: "Verified supplier details and totals.",
      },
    },
    responses: {
      default: {
        item: {
          ...exampleItem,
          status: ReviewStatus.APPROVED_TO_DRAFT,
          createdBillId: "00000000-0000-4000-8000-000000000099",
          revision: 2,
        },
        createdBillId: "00000000-0000-4000-8000-000000000099",
        archivedOriginalId: null,
      },
    },
  },
});

export type ReviewDetailUrlPathParams = typeof GET.types.UrlVariablesOutput;
export type ReviewDetailRequestOutput = typeof GET.types.RequestOutput;
export type ReviewDetailResponseOutput = typeof GET.types.ResponseOutput;

export type ReviewResolveUrlPathParams = typeof POST.types.UrlVariablesOutput;
export type ReviewResolveRequestOutput = typeof POST.types.RequestOutput;
export type ReviewResolveResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { GET, POST };
export default endpoints;
