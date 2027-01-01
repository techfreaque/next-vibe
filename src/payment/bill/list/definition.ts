/**
 * AP Bill List Endpoint Definition
 * GET — list bills for a company with optional status filter and pagination
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  type ResourceViewConfig,
  resourceViewRef,
} from "next-vibe/core/definition/resource-view";
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import {
  collectionAmountSchema,
  collectionExportSchema,
  collectionQuerySchema,
} from "next-vibe/unified-ui/templates/collection/model";
import { z } from "zod";

import {
  BillListStatus,
  BillListStatuses,
  BillListStatusOptions,
  BillStatus,
} from "../../enum";
import billApprove from "../[billId]/approve/definition";
import billDetail from "../[billId]/get/definition";
import { payingRunSchema } from "../payment-batch/problems";
import {
  billDuplicateReportSchema,
  scheduledBillDuplicateReportSchema,
} from "../shared/duplicate-types";
import { type BillListTranslationKey, scopedTranslation } from "./i18n";

const BillListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BillListWidget })),
);
const BillCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BillCollectionControls })),
);

const fields = customWidgetObject({
  render: BillListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(
      scopedTranslation,
      "figureNames.collectionSummary",
    ),
    // REQUEST FIELDS
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "companyId.label" as const,
      description: "companyId.description" as const,
      schema: z.string().uuid().optional(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),

    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "search.label",
      placeholder: "search.placeholder",
      description: "search.description",
      schema: z.string().trim().max(160).optional(),
    }),

    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "status.label" as const,
      description: "status.description" as const,
      placeholder: "status.placeholder" as const,
      options: BillListStatusOptions,
      schema: z.enum(BillListStatuses).optional(),
    }),

    dateFrom: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "collection.dateFrom",
      schema: z.iso.date().optional(),
      includeInCacheKey: true,
    }),
    dateTo: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "collection.dateTo",
      schema: z.iso.date().optional(),
      includeInCacheKey: true,
    }),
    unpaid: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "collection.unpaid",
      schema: z.boolean().optional(),
      includeInCacheKey: true,
    }),
    overdue: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "widget.overdue",
      schema: z.boolean().optional(),
      includeInCacheKey: true,
    }),
    needsReview: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "collection.needsReview",
      schema: z.boolean().optional(),
      includeInCacheKey: true,
    }),

    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "page.label" as const,
      description: "page.description" as const,
      schema: z.coerce.number().int().min(1).default(1),
    }),

    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "pageSize.label" as const,
      description: "pageSize.description" as const,
      schema: z.coerce.number().int().min(1).max(100).default(20),
    }),

    collection: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.JSON,
      label: "get.titleShort",
      hidden: true,
      includeInCacheKey: true,
      schema: collectionQuerySchema,
    }),
    dueInSevenDays: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "collection.dueWeek",
      schema: z.boolean().optional(),
    }),

    billIds: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.JSON,
      label: "get.titleShort",
      hidden: true,
      includeInCacheKey: true,
      schema: z.array(z.uuid()).min(1).max(100).optional(),
    }),

    duplicateReview: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "duplicates.report",
      schema: z.boolean().optional(),
      includeInCacheKey: true,
      hidden: true,
    }),

    // RESPONSE FIELDS
    canReviewDuplicates: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "duplicates.report",
      schema: z.boolean().optional(),
      hidden: true,
    }),
    duplicateReport: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "duplicates.report",
      schema: billDuplicateReportSchema.optional(),
      hidden: true,
    }),
    scheduledDuplicateReport: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "duplicates.scheduled",
      schema: scheduledBillDuplicateReportSchema.optional(),
      hidden: true,
    }),
    collectionExport: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.titleShort",
      hidden: true,
      schema: collectionExportSchema,
    }),
    collectionScope: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.titleShort",
      hidden: true,
      schema: z.string().optional(),
    }),
    collectionCompanyIds: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "companyId.label",
      hidden: true,
      schema: z.array(z.uuid()).optional(),
    }),
    collectionTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.billTotal",
      hidden: true,
      schema: z.array(collectionAmountSchema).optional(),
    }),
    collectionOpenTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.array(collectionAmountSchema).optional(),
    }),
    supplierBankGaps: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z
        .array(
          z.object({
            supplier: z.string(),
            receiptCount: z.number(),
            oldest: z.iso.date(),
          }),
        )
        .optional(),
    }),
    hasFilters: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "page.label",
      schema: z.number(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "pageSize.label",
      schema: z.number(),
    }),
    pageCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "widget.pageCount",
      schema: z.number(),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "companyId.label",
      schema: z.string().nullable(),
    }),
    selectedCompanyName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "companyId.label",
      schema: z.string().nullable(),
    }),

    totalCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.totalCount" as const,
      schema: z.number(),
    }),

    bills: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "companyId.label",
            schema: z.string().nullable(),
          }),
          companyName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "companyId.label",
            schema: z.string().nullable(),
          }),
          isOverdue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.overdue",
            schema: z.boolean(),
          }),
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          supplierName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.supplierName" as const,
            schema: z.string(),
          }),
          billNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.billNumber" as const,
            schema: z.string().nullable(),
          }),
          billDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.billDate" as const,
            fieldType: FieldDataType.DATE,
            schema: z.coerce.date(),
          }),
          dueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.dueDate" as const,
            fieldType: FieldDataType.DATE,
            schema: z.coerce.date().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.currency" as const,
            schema: z.string(),
          }),
          approvalIntent: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.literal(BillStatus.RECEIVED).nullable().optional(),
          }),
          billTotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.billTotal" as const,
            schema: z.number(),
          }),
          actualCost: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.actualCost",
            schema: z.number().optional(),
          }),
          openAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.openAmount" as const,
            schema: z.number().nullable(),
          }),
          paymentRun: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.status" as const,
            hidden: true,
            schema: payingRunSchema.optional(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "get.response.status" as const,
            enumOptions: BillListStatusOptions,
            schema: z.enum(BillListStatuses),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.createdAt" as const,
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date(),
          }),
        },
      }),
    }),
  },
});

type BillListPreset = NonNullable<
  ResourceViewConfig<BillListTranslationKey, typeof fields>["presets"]
>[number];

const presets: BillListPreset[] = [
  {
    id: "unpaid",
    title: "collection.unpaid",
    request: { unpaid: true },
  },
  {
    id: "awaiting-bank",
    title: BillListStatus.AWAITING_BANK,
    request: { status: BillListStatus.AWAITING_BANK },
  },
  {
    id: "overdue",
    title: "widget.overdue",
    request: { overdue: true },
  },
  {
    id: "due-week",
    title: "collection.dueWeek",
    request: { dueInSevenDays: true },
  },
  {
    id: "needs-review",
    title: "collection.needsReview",
    request: { needsReview: true },
  },
];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "bill", "list"],
  aliases: ["payment-bill-list"],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "list" as const,
  tags: ["tags.payment" as const, "tags.bill" as const, "tags.ap" as const],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER],
  defaultWebPinned: [UserRole.ADMIN],
  ui: {
    kind: "collection",
    job: "pay-bills",
    recordOf: "bill",
    scope: "company",
    savedViews: [
      { id: "all", title: "status.placeholder", filters: [] },
      {
        id: "overdue",
        title: "widget.overdue",
        filters: [{ column: "overdue", operator: "equals", value: true }],
        sort: { column: "due", direction: "asc" },
      },
      {
        id: "due-week",
        title: "collection.dueWeek",
        filters: [{ column: "due-week", operator: "equals", value: true }],
        sort: { column: "due", direction: "asc" },
      },
      {
        id: "needs-review",
        title: "collection.needsReview",
        filters: [{ column: "needs-review", operator: "equals", value: true }],
      },
      {
        id: "approved",
        title: "collection.unpaid",
        filters: [
          { column: "status", operator: "equals", value: BillStatus.APPROVED },
        ],
      },
      {
        id: "awaiting-bank",
        title: BillListStatus.AWAITING_BANK,
        filters: [
          {
            column: "status",
            operator: "equals",
            value: BillListStatus.AWAITING_BANK,
          },
        ],
      },
      {
        id: "paid",
        title: BillStatus.PAID,
        filters: [
          { column: "status", operator: "equals", value: BillStatus.PAID },
        ],
      },
    ],
    view: {
      rows: "bills" as const,
      identity: "id",
      title: "billNumber",
      presentation: {
        heading: "supplierName",
        reference: "billNumber",
        priority: [
          "dueDate",
          "status",
          "openAmount",
          "actualCost",
          "billTotal",
        ],
      },
      columns: [
        "billNumber",
        "supplierName",
        "billTotal",
        "actualCost",
        "dueDate",
        "billDate",
        "status",
        "openAmount",
      ],
      filters: [
        "search",
        "status",
        "dateFrom",
        "dateTo",
        "unpaid",
        "needsReview",
        "overdue",
        "dueInSevenDays",
      ],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "totalCount",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "status", filter: "status" },
      totals: "collectionTotals",
      sums: [
        {
          field: "billTotal",
          currency: "currency",
          total: "collectionTotals",
        },
        {
          field: "openAmount",
          currency: "currency",
          total: "collectionOpenTotals",
        },
      ],
      calendar: { field: "dueDate", basis: "date" },
      savable: ["status", "needsReview"],
      presets,
      empty: { title: "widget.empty.title", hint: "widget.empty.hint" },
      open: resourceViewRef(fields, "bills", billDetail.GET, {
        urlPathParams: { billId: "id" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "bills",
          billApprove.POST,
          {
            urlPathParams: { billId: "id" },
            data: { expectedStatus: { row: "approvalIntent" } },
          },
          {
            confirm: true,
            when: { field: "approvalIntent", in: [BillStatus.RECEIVED] },
          },
        ),
      ],
      controls: BillCollectionControls,
    },
  },

  fields,

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        page: 1,
        pageSize: 20,
      },
      secondPage: {
        companyId: "00000000-0000-4000-8000-000000000001",
        page: 2,
        pageSize: 1,
      },
      emptyFilter: {
        companyId: "00000000-0000-4000-8000-000000000001",
        search: "ZZ-NO-MATCH",
        page: 1,
        pageSize: 20,
      },
    },
    responses: {
      default: {
        totalCount: 1,
        hasFilters: true,
        currentPage: 1,
        pageSizeApplied: 20,
        pageCount: 1,
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        selectedCompanyName: "Harbour Ledger & Supply",
        bills: [
          {
            id: "456e7890-e89b-12d3-a456-426614174000",
            companyId: "00000000-0000-4000-8000-000000000001",
            companyName: "Harbour Ledger & Supply",
            supplierName: "North Harbour Paper & Office Supplies",
            billNumber: "BILL-2042",
            billDate: new Date("2026-11-01T00:00:00.000Z"),
            dueDate: new Date("2026-11-18T00:00:00.000Z"),
            currency: "EUR",
            billTotal: 1190,
            openAmount: 1190,
            status: BillStatus.APPROVED,
            isOverdue: true,
            createdAt: new Date("2026-11-01T00:00:00.000Z"),
          },
        ],
      },
      secondPage: {
        totalCount: 2,
        hasFilters: true,
        currentPage: 2,
        pageSizeApplied: 1,
        pageCount: 2,
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        selectedCompanyName: "Harbour Ledger & Supply",
        bills: [
          {
            id: "456e7890-e89b-12d3-a456-426614174000",
            companyId: "00000000-0000-4000-8000-000000000001",
            companyName: "Harbour Ledger & Supply",
            supplierName: "North Harbour Paper & Office Supplies",
            billNumber: "BILL-2042",
            billDate: new Date("2026-11-01T00:00:00.000Z"),
            dueDate: new Date("2026-11-18T00:00:00.000Z"),
            currency: "EUR",
            billTotal: 1190,
            openAmount: 1190,
            status: BillStatus.APPROVED,
            isOverdue: true,
            createdAt: new Date("2026-11-01T00:00:00.000Z"),
          },
        ],
      },
      emptyFilter: {
        totalCount: 0,
        hasFilters: true,
        currentPage: 1,
        pageSizeApplied: 20,
        pageCount: 1,
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        selectedCompanyName: "Harbour Ledger & Supply",
        bills: [],
      },
    },
  },
});

export type BillListRequestOutput = typeof GET.types.RequestOutput;
export type BillListResponseOutput = typeof GET.types.ResponseOutput;

const endpoints = { GET };
export default endpoints;
