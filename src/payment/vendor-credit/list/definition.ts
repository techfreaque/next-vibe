/**
 * Supplier Credit Note List
 * GET: a company's supplier credit notes with what is used and what is left,
 * search, status and vendor filters, the "not fully used" preset and status
 * groups.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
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
import { z } from "zod";

import noteDetail from "../[creditNoteId]/get/definition";
import {
  VENDOR_CREDIT_EXAMPLE_IDS,
  VENDOR_CREDIT_LIST_ALIAS,
  vendorCreditAllowedRoles,
  vendorCreditErrorTypes,
} from "../definition-shared";
import {
  VendorCreditStatus,
  VendorCreditStatusDB,
  VendorCreditStatusOptions,
} from "../enum";
import { scopedTranslation, type VendorCreditTranslationKey } from "../i18n";

const ListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorCreditListWidget })),
);

const fields = customWidgetObject({
  render: ListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(
      scopedTranslation,
      "figureNames.collectionSummary",
    ),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
      label: "fields.companyId.label" as const,
      description: "fields.companyId.description" as const,
      placeholder: "fields.companyId.placeholder" as const,
      schema: z.uuid().optional(),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search.label" as const,
      description: "fields.search.description" as const,
      placeholder: "fields.search.placeholder" as const,
      schema: z.string().trim().max(160).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status.label" as const,
      description: "fields.status.description" as const,
      placeholder: "fields.status.placeholder" as const,
      options: VendorCreditStatusOptions,
      schema: z.enum(VendorCreditStatusDB).optional(),
    }),
    vendorId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/purchasing/vendor/list/definition")).default.GET,
      labelField: "name",
      label: "fields.vendorId.label" as const,
      description: "fields.vendorId.description" as const,
      placeholder: "fields.vendorId.placeholder" as const,
      schema: z.uuid().optional(),
    }),
    openOnly: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.openOnly.label" as const,
      description: "fields.openOnly.description" as const,
      schema: z.boolean().optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page.label" as const,
      description: "fields.page.description" as const,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.pageSize.label" as const,
      description: "fields.pageSize.description" as const,
      schema: z.coerce.number().int().min(1).max(100).default(50),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canWrite" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.count" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.page.label" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.pageSize.label" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    notes: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          creditNoteNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.creditNoteNumber" as const,
            schema: z.string(),
          }),
          supplierName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.supplierName" as const,
            schema: z.string(),
          }),
          issueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "response.issueDate" as const,
            schema: dateSchema,
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.total" as const,
            schema: z.number(),
          }),
          remaining: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.remaining" as const,
            schema: z.number(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.currency" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.status" as const,
            enumOptions: VendorCreditStatusOptions,
            schema: z.enum(VendorCreditStatusDB),
          }),
        },
      }),
    }),
  },
});

type VendorCreditListPreset = NonNullable<
  ResourceViewConfig<VendorCreditTranslationKey, typeof fields>["presets"]
>[number];

const presets: VendorCreditListPreset[] = [
  {
    id: "open",
    title: "list.widget.presetOpen",
    request: { openOnly: true },
  },
  {
    id: "drafts",
    title: "list.widget.presetDrafts",
    request: { status: VendorCreditStatus.DRAFT },
  },
];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "vendor-credit", "list"],
  aliases: [VENDOR_CREDIT_LIST_ALIAS] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "list" as const,
  tags: ["tags.vendorCredit" as const, "tags.ap" as const],
  allowedRoles: vendorCreditAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    job: "pay-bills",
    recordOf: "vendor-credit-note",
    scope: "company",
    view: {
      rows: "notes",
      identity: "id",
      title: "creditNoteNumber",
      presentation: {
        heading: "supplierName",
        reference: "creditNoteNumber",
        priority: ["issueDate", "status", "remaining"],
      },
      columns: [
        "creditNoteNumber",
        "supplierName",
        "issueDate",
        "total",
        "remaining",
        "status",
      ],
      filters: ["search", "status", "vendorId", "openOnly"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "status", filter: "status" },
      sums: [
        { field: "total", currency: "currency" },
        { field: "remaining", currency: "currency" },
      ],
      empty: { title: "list.widget.empty" },
      savable: ["status", "vendorId", "openOnly"],
      presets,
      open: resourceViewRef(fields, "notes", noteDetail.GET, {
        urlPathParams: { creditNoteId: "id" },
      }),
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: vendorCreditErrorTypes,

  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: VENDOR_CREDIT_EXAMPLE_IDS.company,
        page: 1,
        pageSize: 50,
      },
    },
    responses: {
      default: {
        selectedCompanyId: VENDOR_CREDIT_EXAMPLE_IDS.company,
        canWrite: true,
        total: 1,
        currentPage: 1,
        pageSizeApplied: 50,
        notes: [
          {
            id: VENDOR_CREDIT_EXAMPLE_IDS.note,
            creditNoteNumber: "CN-2026-014",
            supplierName: "Office Supplies Ltd",
            issueDate: new Date("2026-12-07T00:00:00.000Z"),
            total: 59.5,
            remaining: 0,
            currency: "EUR",
            status: "enums.status.posted",
          },
        ],
      },
    },
  },
});

export type VendorCreditListRequestOutput = typeof GET.types.RequestOutput;
export type VendorCreditListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
