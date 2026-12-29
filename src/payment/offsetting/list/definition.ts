/**
 * Offsets of a company, and the businesses that owe it money while it owes
 * them money too.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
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

import offsetGet from "../[offsetId]/definition";
import { MUTUAL_OFFSET_STATUSES, MutualOffsetStatusOptions } from "../enum";
import { scopedTranslation } from "../i18n";

const MutualOffsetListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MutualOffsetListWidget })),
);

const MutualOffsetListControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MutualOffsetListControls })),
);

const fields = customWidgetObject({
  render: MutualOffsetListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "list.fields.companyId.label" as const,
      description: "list.fields.companyId.description" as const,
      schema: z.uuid().optional(),
      includeInCacheKey: true,
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "list.fields.search.label" as const,
      description: "list.fields.search.description" as const,
      placeholder: "list.fields.search.placeholder" as const,
      includeInCacheKey: true,
      schema: z.string().trim().max(200).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "list.fields.status.label" as const,
      description: "list.fields.status.description" as const,
      placeholder: "list.fields.status.placeholder" as const,
      options: MutualOffsetStatusOptions,
      includeInCacheKey: true,
      schema: z.enum(MUTUAL_OFFSET_STATUSES).optional(),
    }),
    currency: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.CURRENCY_SELECT,
      label: "list.fields.currency.label" as const,
      description: "list.fields.currency.description" as const,
      placeholder: "list.fields.currency.placeholder" as const,
      includeInCacheKey: true,
      schema: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{3}$/)
        .optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.fields.page.label" as const,
      description: "list.fields.page.description" as const,
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.fields.pageSize.label" as const,
      description: "list.fields.pageSize.description" as const,
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).max(100).default(20),
    }),

    totalCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.response.totalCount" as const,
      schema: z.number().int().nonnegative(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.fields.page.label" as const,
      schema: z.number().int().min(1),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.fields.pageSize.label" as const,
      schema: z.number().int().min(1),
    }),
    pageCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.fields.page.label" as const,
      schema: z.number().int().min(1),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    selectedCompanyName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.response.selectedCompanyName" as const,
      schema: z.string().nullable(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),

    eligibleCounterparties: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          key: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.string(),
          }),
          counterpartyName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.counterpartyName" as const,
            schema: z.string(),
          }),
          counterpartyTaxId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.counterpartyTaxId" as const,
            schema: z.string().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.currency" as const,
            schema: z.string(),
          }),
          totalReceivableOpenCents: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.receivableOpenCents" as const,
            schema: z.number().int().nonnegative(),
          }),
          totalPayableOpenCents: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.payableOpenCents" as const,
            schema: z.number().int().nonnegative(),
          }),
          maxOffsettableCents: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.maxOffsettableCents" as const,
            schema: z.number().int().positive(),
          }),
          receivables: responseArrayField(scopedTranslation, {
            type: WidgetType.CONTAINER,
            child: objectField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              layoutType: LayoutType.GRID_2_COLUMNS,
              usage: { response: true },
              children: {
                invoiceId: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  hidden: true,
                  schema: z.uuid(),
                }),
                documentNumber: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  label: "list.response.documentNumber" as const,
                  schema: z.string(),
                }),
                totalCents: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  hidden: true,
                  schema: z.number().int().nonnegative(),
                }),
                openCents: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  label: "list.response.openBeforeCents" as const,
                  schema: z.number().int().positive(),
                }),
                dueDate: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  hidden: true,
                  schema: z.string().nullable(),
                }),
              },
            }),
          }),
          payables: responseArrayField(scopedTranslation, {
            type: WidgetType.CONTAINER,
            child: objectField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              layoutType: LayoutType.GRID_2_COLUMNS,
              usage: { response: true },
              children: {
                billId: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  hidden: true,
                  schema: z.uuid(),
                }),
                documentNumber: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  label: "list.response.documentNumber" as const,
                  schema: z.string(),
                }),
                totalCents: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  hidden: true,
                  schema: z.number().int().nonnegative(),
                }),
                openCents: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  label: "list.response.openBeforeCents" as const,
                  schema: z.number().int().positive(),
                }),
                dueDate: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  hidden: true,
                  schema: z.string().nullable(),
                }),
              },
            }),
          }),
        },
      }),
    }),

    offsets: responseArrayField(scopedTranslation, {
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
          offsetNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.offsetNumber" as const,
            schema: z.string(),
          }),
          counterpartyName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.counterpartyName" as const,
            schema: z.string(),
          }),
          counterpartyTaxId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.counterpartyTaxId" as const,
            schema: z.string().nullable(),
          }),
          offsetDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.offsetDate" as const,
            fieldType: FieldDataType.DATE,
            schema: z.string(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.totalOffsetFormatted" as const,
            schema: z.string(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "list.response.status",
            options: MutualOffsetStatusOptions,
            schema: z.enum(MUTUAL_OFFSET_STATUSES),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "offsetting", "list"],
  aliases: ["payment-offsetting-list"],
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "repeat" as const,
  tags: [
    "tags.payment" as const,
    "tags.offsetting" as const,
    "tags.ar" as const,
    "tags.ap" as const,
    "tags.netting" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: {
    kind: "collection",
    job: "pay-bills",
    recordOf: "mutual-offset",
    scope: "company",
    view: {
      rows: "offsets",
      identity: "id",
      title: "counterpartyName",
      presentation: {
        reference: "offsetNumber",
        priority: ["total", "status", "offsetDate"],
      },
      columns: [
        "counterpartyName",
        "offsetNumber",
        "offsetDate",
        "status",
        "total",
      ],
      filters: ["search", "status", "currency"],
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
      money: [{ field: "total", currency: "currency" }],
      savable: ["status"],
      presets: [
        {
          id: "draft",
          title: "enums.offsetStatus.DRAFT",
          request: { status: "DRAFT" },
        },
        {
          id: "posted",
          title: "enums.offsetStatus.POSTED",
          request: { status: "POSTED" },
        },
        {
          id: "reversed",
          title: "enums.offsetStatus.REVERSED",
          request: { status: "REVERSED" },
        },
      ],
      create: false,
      empty: {
        title: "list.widget.emptyTitle",
        hint: "list.widget.emptyMessage",
      },
      controls: MutualOffsetListControlsLazy,
      open: resourceViewRef(fields, "offsets", offsetGet.GET, {
        urlPathParams: { offsetId: "id" },
      }),
    },
  },

  fields,
  options: {
    formOptions: { autoSubmit: true, debounceMs: 250, persistForm: false },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        page: 1,
        pageSize: 20,
      },
    },
    responses: {
      default: {
        totalCount: 1,
        currentPage: 1,
        pageSizeApplied: 20,
        pageCount: 1,
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        selectedCompanyName: "Acme GmbH",
        canManage: true,
        eligibleCounterparties: [
          {
            key: "EUR:vat:SK2020123456",
            counterpartyName: "Danube Partner s.r.o.",
            counterpartyTaxId: "SK2020123456",
            currency: "EUR",
            totalReceivableOpenCents: 100_000,
            totalPayableOpenCents: 60_000,
            maxOffsettableCents: 60_000,
            receivables: [
              {
                invoiceId: "11111111-1111-4111-8111-111111111111",
                documentNumber: "INV-2026-001",
                totalCents: 100_000,
                openCents: 100_000,
                dueDate: "2026-12-31",
              },
            ],
            payables: [
              {
                billId: "22222222-2222-4222-8222-222222222222",
                documentNumber: "BILL-2026-001",
                totalCents: 60_000,
                openCents: 60_000,
                dueDate: "2026-12-31",
              },
            ],
          },
        ],
        offsets: [
          {
            id: "33333333-3333-4333-8333-333333333333",
            offsetNumber: "OFF-2026-0001",
            counterpartyName: "Danube Partner s.r.o.",
            counterpartyTaxId: "SK2020123456",
            offsetDate: "2026-12-07",
            total: "600.00",
            currency: "EUR",
            status: "DRAFT",
          },
        ],
      },
    },
  },
});

export type MutualOffsetListRequestOutput = typeof GET.types.RequestOutput;
export type MutualOffsetListResponseOutput = typeof GET.types.ResponseOutput;

const endpoints = { GET } as const;
export default endpoints;
