/**
 * Invoice List Endpoint
 * GET — paginated list of AR invoices for a company
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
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
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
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
import { collectionAmountSchema } from "next-vibe/unified-ui/templates/collection/model";
import { z } from "zod";

import customerDetail from "@/users/user/[id]/definition";

import {
  InvoiceStatus,
  InvoiceStatusDB,
  InvoiceStatusOptions,
} from "../../enum";
import invoiceDeliveryLog from "../[invoiceId]/deliver/definition";
import invoiceDetail from "../[invoiceId]/get/definition";
import reminderDraft from "../[invoiceId]/send-reminder/definition";
import invoiceReminders from "../reminders/run/definition";
import {
  invoiceDisplayStatusOptions,
  invoiceDisplayStatusSchema,
} from "./display-status";
import { OVERDUE_INVOICE_FILTER } from "./filters";
import { type InvoiceListTranslationKey, scopedTranslation } from "./i18n";

const InvoiceListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceListWidget })),
);

const InvoiceCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceCollectionControls })),
);

const fields = customWidgetObject({
  usage: { request: "data", response: true },
  render: InvoiceListWidget,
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
      columns: 6,
      options: [
        { value: OVERDUE_INVOICE_FILTER, label: "widget.overdue" },
        ...InvoiceStatusOptions,
      ],
      schema: z.enum([...InvoiceStatusDB, OVERDUE_INVOICE_FILTER]).optional(),
    }),

    selection: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      hidden: true,
      includeInCacheKey: true,
      label: "widget.creditable",
      schema: z.literal("credit").optional(),
    }),
    customerId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "customerId.label" as const,
      description: "customerId.description" as const,
      columns: 6,
      schema: z.string().uuid().optional(),
      listEndpoint: async () =>
        (await import("@/users/list/definition")).default.GET,
      labelField: "privateName",
    }),

    partnerId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "partnerId.label" as const,
      description: "partnerId.description" as const,
      columns: 6,
      schema: z.uuid().optional(),
      listEndpoint: async () =>
        (await import("@/contacts/partner/list/definition")).default.GET,
      labelField: "name",
    }),

    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "page.label" as const,
      description: "page.description" as const,
      columns: 6,
      schema: z.coerce.number().int().min(1).default(1),
    }),

    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "pageSize.label" as const,
      description: "pageSize.description" as const,
      columns: 6,
      schema: z.coerce.number().int().min(1).max(100).default(20),
    }),

    // RESPONSE FIELDS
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
    selectedCompanyCurrency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.enum(CurrenciesArr).nullable().optional(),
    }),
    canCreateInvoice: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    selectedCompanyName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "companyId.label",
      schema: z.string().nullable(),
    }),
    selectedPartnerId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.uuid().optional(),
    }),
    selectedPartnerName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.string().optional(),
    }),

    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.total" as const,
      schema: z.number(),
    }),

    collectionTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.amount",
      hidden: true,
      schema: z.array(collectionAmountSchema).optional(),
    }),

    collectionOpenTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.amountDue",
      hidden: true,
      schema: z.array(collectionAmountSchema).optional(),
    }),

    invoices: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      columns: 12,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        columns: 12,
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
          mailGap: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.status" as const,
            schema: z.object({ retryId: z.uuid().nullable() }).optional(),
          }),
          invoiceNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.invoiceSequenceNumber",
            schema: z.string().nullable(),
          }),
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.id" as const,
            schema: z.string(),
          }),
          invoiceSequenceNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.invoiceSequenceNumber" as const,
            schema: z.number().nullable(),
          }),
          customerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.customerId" as const,
            schema: z.string().nullable(),
          }),
          partnerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "partnerId.label",
            schema: z.string().nullable().optional(),
          }),
          customerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.customerName",
            schema: z.string().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.currency" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "get.response.status" as const,
            options: InvoiceStatusOptions,
            schema: z.enum(InvoiceStatusDB),
          }),
          displayStatus: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "get.response.status",
            options: invoiceDisplayStatusOptions,
            schema: invoiceDisplayStatusSchema.optional(),
          }),
          amount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.amount" as const,
            schema: z.string(),
          }),
          invoiceDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "get.response.invoiceDate" as const,
            schema: dateSchema,
          }),
          dueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "get.response.dueDate" as const,
            schema: dateSchema.nullable(),
          }),
          notes: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.notes" as const,
            schema: z.string().nullable(),
          }),
          lineCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.lineCount" as const,
            schema: z.number(),
          }),
          amountPaid: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.amountPaid" as const,
            schema: z.number(),
          }),
          amountDue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.amountDue" as const,
            schema: z.number(),
          }),
          isOverdue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.isOverdue" as const,
            schema: z.boolean(),
          }),
          canRemind: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.overdue",
            hidden: true,
            schema: z.boolean().optional(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.createdAt" as const,
            schema: dateSchema,
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.updatedAt" as const,
            schema: dateSchema,
          }),
        },
      }),
    }),
  },
});

const draftPreset = {
  id: "draft",
  title: InvoiceStatus.DRAFT,
  request: { status: InvoiceStatus.DRAFT },
} satisfies NonNullable<
  ResourceViewConfig<InvoiceListTranslationKey, typeof fields>["presets"]
>[number];

const unpaidPreset = {
  id: "unpaid",
  title: "unpaid",
  request: { status: InvoiceStatus.OPEN },
} satisfies NonNullable<
  ResourceViewConfig<InvoiceListTranslationKey, typeof fields>["presets"]
>[number];

const overduePreset = {
  id: "overdue",
  title: "widget.overdue",
  request: { status: OVERDUE_INVOICE_FILTER },
} satisfies NonNullable<
  ResourceViewConfig<InvoiceListTranslationKey, typeof fields>["presets"]
>[number];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "invoice", "list"],
  aliases: ["payment-invoice-list"],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "list" as const,
  tags: ["tags.payment" as const, "tags.invoice" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "invoice",
    scope: "company",
    view: {
      rows: "invoices" as const,
      identity: "id",
      title: "customerName",
      presentation: {
        reference: "invoiceNumber",
        priority: ["dueDate", "displayStatus", "amountDue", "amount"],
      },
      columns: [
        "customerName",
        "amountDue",
        "dueDate",
        "displayStatus",
        "invoiceNumber",
        "invoiceDate",
        "amount",
      ],
      filters: ["search", "status", "customerId", "partnerId"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "displayStatus" },
      totals: "collectionTotals",
      sums: [
        { field: "amount", currency: "currency", total: "collectionTotals" },
        {
          field: "amountDue",
          currency: "currency",
          total: "collectionOpenTotals",
        },
      ],
      calendar: { field: "dueDate", basis: "date" },
      savable: ["status"],
      presets: [draftPreset, unpaidPreset, overduePreset],
      empty: { title: "widget.empty.title" },
      open: resourceViewRef(fields, "invoices", invoiceDetail.GET, {
        urlPathParams: { invoiceId: "id" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "invoices",
          reminderDraft.POST,
          { urlPathParams: { invoiceId: { row: "id" } } },
          {
            openForm: true,
            placement: "button",
            showOnPhone: true,
            when: { field: "canRemind", in: [true] },
          },
        ),
        resourceViewRef(
          fields,
          "invoices",
          invoiceReminders.POST,
          {
            data: { companyId: { row: "companyId" }, invoiceId: { row: "id" } },
          },
          {
            openForm: true,
            placement: "menu",
            when: { field: "canRemind", in: [true] },
          },
        ),
      ],
      related: [
        resourceViewRef(fields, "invoices", customerDetail.GET, {
          urlPathParams: { id: { row: "customerId" } },
        }),
      ],
      activity: resourceViewRef(fields, "invoices", invoiceDeliveryLog.GET, {
        urlPathParams: { invoiceId: "id" },
      }),
      controls: InvoiceCollectionControls,
    },
  },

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
        total: 1,
        hasFilters: true,
        currentPage: 1,
        pageSizeApplied: 20,
        pageCount: 1,
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        selectedCompanyName: "Harbour Ledger & Supply",
        canCreateInvoice: true,
        invoices: [
          {
            id: "456e7890-e89b-12d3-a456-426614174000",
            companyId: "00000000-0000-4000-8000-000000000001",
            companyName: "Harbour Ledger & Supply",
            invoiceNumber: "INV-1042",
            invoiceSequenceNumber: 1042,
            customerId: "00000000-0000-4000-8000-000000000003",
            customerName: "Monika Kováčová",
            currency: "USD",
            status: InvoiceStatus.OPEN,
            amount: "325.00",
            invoiceDate: new Date("2026-11-04T00:00:00.000Z"),
            dueDate: new Date("2026-11-18T00:00:00.000Z"),
            notes: null,
            lineCount: 2,
            amountPaid: 0,
            amountDue: 325,
            isOverdue: true,
            createdAt: new Date("2026-11-04T00:00:00.000Z"),
            updatedAt: new Date("2026-11-09T00:00:00.000Z"),
          },
        ],
      },
      secondPage: {
        total: 2,
        hasFilters: true,
        currentPage: 2,
        pageSizeApplied: 1,
        pageCount: 2,
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        selectedCompanyName: "Harbour Ledger & Supply",
        canCreateInvoice: true,
        invoices: [
          {
            id: "456e7890-e89b-12d3-a456-426614174000",
            companyId: "00000000-0000-4000-8000-000000000001",
            companyName: "Harbour Ledger & Supply",
            invoiceNumber: "INV-1042",
            invoiceSequenceNumber: 1042,
            customerId: "00000000-0000-4000-8000-000000000003",
            customerName: "Monika Kováčová",
            currency: "USD",
            status: InvoiceStatus.OPEN,
            amount: "325.00",
            invoiceDate: new Date("2026-11-04T00:00:00.000Z"),
            dueDate: new Date("2026-11-18T00:00:00.000Z"),
            notes: null,
            lineCount: 2,
            amountPaid: 0,
            amountDue: 325,
            isOverdue: true,
            createdAt: new Date("2026-11-04T00:00:00.000Z"),
            updatedAt: new Date("2026-11-09T00:00:00.000Z"),
          },
        ],
      },
      emptyFilter: {
        total: 0,
        hasFilters: true,
        currentPage: 1,
        pageSizeApplied: 20,
        pageCount: 1,
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        selectedCompanyName: "Harbour Ledger & Supply",
        canCreateInvoice: true,
        invoices: [],
      },
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },
});

export type InvoiceListRequestInput = typeof GET.types.RequestInput;
export type InvoiceListRequestOutput = typeof GET.types.RequestOutput;
export type InvoiceListResponseInput = typeof GET.types.ResponseInput;
export type InvoiceListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
