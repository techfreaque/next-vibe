import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import billGet from "@/payment/bill/[billId]/get/definition";

import reviewResolve from "../[reviewId]/resolve/definition";
import {
  ReviewDocumentTypeDB,
  ReviewDocumentTypeOptions,
  reviewEndpointErrors,
  ReviewSourceChannelDB,
  ReviewSourceChannelOptions,
  ReviewStatus,
  ReviewStatusDB,
  ReviewStatusOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const ReviewInboxListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ReviewInboxListWidget })),
);

const ReviewInboxListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ReviewInboxListControls })),
);

const reviewInboxCountsSchema = z.object({
  pendingReview: z.number().int().nonnegative(),
  needsClarification: z.number().int().nonnegative(),
  approvedToDraft: z.number().int().nonnegative(),
  rejected: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
});

const fields = customWidgetObject({
  usage: { request: "data", response: true },
  render: ReviewInboxListWidgetLazy,
  children: {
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
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status",
      placeholder: "list.anyStatus",
      options: ReviewStatusOptions,
      schema: z.enum(ReviewStatusDB).optional(),
      includeInCacheKey: true,
    }),
    sourceChannel: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.sourceChannel",
      placeholder: "list.anyChannel",
      options: ReviewSourceChannelOptions,
      schema: z.enum(ReviewSourceChannelDB).optional(),
      includeInCacheKey: true,
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search",
      placeholder: "list.searchPlaceholder",
      schema: z.string().trim().max(120).optional(),
      includeInCacheKey: true,
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.page",
      schema: z.coerce.number().int().min(1).optional(),
      includeInCacheKey: true,
    }),
    limit: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.limit",
      schema: z.coerce.number().int().min(1).max(100).default(50),
      includeInCacheKey: true,
    }),
    items: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid(),
          }),
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid(),
          }),
          supplierName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.supplierName",
            schema: z.string().nullable(),
          }),
          documentNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.documentNumber",
            schema: z.string().nullable(),
          }),
          issueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "fields.issueDate",
            schema: z.string().nullable(),
          }),
          problems: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.problems",
            schema: z.string().nullable(),
          }),
          documentType: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.documentType",
            options: ReviewDocumentTypeOptions,
            schema: z.enum(ReviewDocumentTypeDB),
          }),
          sourceChannel: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.sourceChannel",
            options: ReviewSourceChannelOptions,
            schema: z.enum(ReviewSourceChannelDB),
          }),
          totalAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.totalAmount",
            schema: z.string().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.string().nullable(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status",
            options: ReviewStatusOptions,
            schema: z.enum(ReviewStatusDB),
          }),
          sourceFilename: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.string().nullable(),
          }),
          sourceSha256: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.string(),
          }),
          matchedVendorId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          duplicateCandidateBillIds: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.array(z.uuid()),
          }),
          overallConfidence: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.string(),
          }),
          uncertaintyReasons: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.array(z.string()),
          }),
          createdBillId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          revision: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.number().int().positive(),
          }),
          canCheck: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.boolean(),
          }),
        },
      }),
    }),
    pagination: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.page",
      schema: z.object({
        currentPage: z.number(),
        pageCount: z.number(),
        pageSizeApplied: z.number(),
        totalCount: z.number(),
      }),
    }),
    counts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.title",
      schema: reviewInboxCountsSchema,
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.title",
      schema: z.boolean(),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "supplier-evidence", "review", "list"],
  aliases: ["supplier-document-review-inbox"],
  title: "list.title",
  titleShort: "list.titleShort",
  description: "list.description",
  category: "finance",
  subCategory: "Finance: Suppliers",
  icon: "inbox",
  tags: ["tags.finance", "tags.suppliers", "tags.review", "tags.ubl"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],
  ui: {
    kind: "collection",
    recordOf: "supplier-document",
    job: "pay-bills",
    scope: "company",
    view: {
      controls: ReviewInboxListControls,
      rows: "items",
      identity: "id",
      title: "documentNumber",
      presentation: {
        heading: "supplierName",
        reference: "documentNumber",
        priority: ["problems", "status", "totalAmount"],
      },
      columns: [
        "documentNumber",
        "supplierName",
        "issueDate",
        "problems",
        "sourceChannel",
        "totalAmount",
        "status",
      ],
      money: [{ field: "totalAmount", currency: "currency" }],
      filters: ["status", "sourceChannel", "search"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "limit",
        total: "pagination.totalCount",
        appliedPage: "pagination.currentPage",
        appliedPageSize: "pagination.pageSizeApplied",
      },
      company: { request: "companyId" },
      group: { field: "status", filter: "status" },
      savable: ["status", "sourceChannel"],
      presets: [
        {
          id: "to-check",
          title: "PENDING_REVIEW",
          request: { status: ReviewStatus.PENDING_REVIEW },
          count: "counts.pendingReview",
          default: true,
        },
        {
          id: "question",
          title: "NEEDS_CLARIFICATION",
          request: { status: ReviewStatus.NEEDS_CLARIFICATION },
          count: "counts.needsClarification",
        },
        {
          id: "bill",
          title: "APPROVED_TO_DRAFT",
          request: { status: ReviewStatus.APPROVED_TO_DRAFT },
          count: "counts.approvedToDraft",
        },
        {
          id: "rejected",
          title: "REJECTED",
          request: { status: ReviewStatus.REJECTED },
          count: "counts.rejected",
        },
      ],
      empty: { title: "list.emptyTitle", hint: "list.emptyDescription" },
      open: resourceViewRef(fields, "items", reviewResolve.GET, {
        urlPathParams: { reviewId: "id" },
        data: { companyId: "companyId" },
      }),
      related: [
        resourceViewRef(fields, "items", billGet.GET, {
          urlPathParams: { billId: { row: "createdBillId" } },
        }),
      ],
      actions: [
        resourceViewRef(
          fields,
          "items",
          reviewResolve.POST,
          {
            urlPathParams: { reviewId: "id" },
            data: { companyId: "companyId" },
          },
          {
            openForm: true,
            placement: "button",
            when: { field: "canCheck", in: [true] },
          },
        ),
      ],
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },
  fields,
  errorTypes: reviewEndpointErrors,
  successTypes: {
    title: "list.success.title",
    description: "list.success.description",
  },
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        limit: 50,
      },
    },
    responses: {
      default: {
        items: [],
        pagination: {
          currentPage: 1,
          pageCount: 1,
          pageSizeApplied: 50,
          totalCount: 0,
        },
        counts: {
          pendingReview: 0,
          needsClarification: 0,
          approvedToDraft: 0,
          rejected: 0,
          total: 0,
        },
        canManage: true,
      },
    },
  },
});

export type ReviewListRequestOutput = typeof GET.types.RequestOutput;
export type ReviewListResponseOutput = typeof GET.types.ResponseOutput;

const endpoints = { GET };
export default endpoints;
