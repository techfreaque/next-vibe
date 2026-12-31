/**
 * Sales Register List
 * GET: every sale and refund of one company from the single sales sources
 * (invoices incl. website payments, booked provider payments, POS orders and
 * returns), dated on the invoice / payment day. Channel is a column.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import type { ResourceViewConfig } from "next-vibe/core/definition/resource-view";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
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

import { salesAllowedRoles } from "../../order/shared/endpoint-basics";
import {
  SaleKind,
  SaleKindDB,
  SaleKindOptions,
  SalesChannel,
  SalesChannelDB,
  SalesChannelOptions,
} from "../enum";
import { type SalesRegisterTranslationKey, scopedTranslation } from "../i18n";
import { SALE_SOURCES } from "../shared/sources";
import { SALES_REGISTER_ALIAS } from "./constants";

const SalesRegisterWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesRegisterWidget })),
);

const SalesRegisterControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesRegisterControls })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "list.fields.from.label",
});

const isoDay = z.iso.date();

const fields = customWidgetObject({
  render: SalesRegisterWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "list.fields.from.label",
      figures: "list.response.totals",
    }),
    inheritRegisterDates: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "list.fields.from.label",
      hidden: true,
      schema: z.boolean().optional(),
    }),
    registerTotals: senseFigureField(scopedTranslation, "records", {
      label: "figureNames.registerTotals",
    }),
    registerPageTotals: senseFigureField(scopedTranslation, "records", {
      label: "list.response.pageTotals",
      onlyOn: "ownScreen",
    }),
    registerCount: senseFigureField(scopedTranslation, "scalar", {
      label: "list.response.total",
    }),
    salesWindow: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z
        .object({ from: z.coerce.date(), to: z.coerce.date() })
        .optional(),
    }),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
      label: "list.fields.companyId.label" as const,
      description: "list.fields.companyId.description" as const,
      schema: z.uuid().optional(),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "list.fields.search.label" as const,
      description: "list.fields.search.description" as const,
      placeholder: "list.fields.search.placeholder" as const,
      schema: z.string().trim().max(160).optional(),
    }),
    channel: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "list.fields.channel.label" as const,
      description: "list.fields.channel.description" as const,
      placeholder: "list.fields.channel.placeholder" as const,
      options: SalesChannelOptions,
      schema: z.enum(SalesChannelDB).optional(),
    }),
    kind: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "list.fields.kind.label" as const,
      description: "list.fields.kind.description" as const,
      placeholder: "list.fields.kind.placeholder" as const,
      options: SaleKindOptions,
      schema: z.enum(SaleKindDB).optional(),
    }),
    from: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "list.fields.from.label" as const,
      description: "list.fields.from.description" as const,
      schema: isoDay.optional(),
    }),
    to: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "list.fields.to.label" as const,
      description: "list.fields.to.description" as const,
      schema: isoDay.optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.fields.page.label" as const,
      description: "list.fields.page.description" as const,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.fields.pageSize.label" as const,
      description: "list.fields.pageSize.description" as const,
      schema: z.coerce.number().int().min(1).max(200).default(50),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.response.selectedCompanyId" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "list.response.total" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.response.currentPage" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.response.pageSizeApplied" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    pageCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.response.pageCount" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    totals: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.INLINE,
        usage: { response: true },
        children: {
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.currency" as const,
            schema: z.string(),
          }),
          amount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "list.response.totals" as const,
            schema: z.number(),
          }),
        },
      }),
    }),
    sales: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          source: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.source" as const,
            hidden: true,
            schema: z.enum(SALE_SOURCES),
          }),
          day: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.day" as const,
            schema: isoDay,
          }),
          number: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.number" as const,
            schema: z.string(),
          }),
          customerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.customerName" as const,
            schema: z.string().nullable(),
          }),
          channel: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "list.response.channel" as const,
            enumOptions: SalesChannelOptions,
            schema: z.enum(SalesChannelDB),
          }),
          provider: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.provider" as const,
            schema: z.string().nullable(),
          }),
          kind: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "list.response.kind" as const,
            enumOptions: SaleKindOptions,
            schema: z.enum(SaleKindDB),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.currency" as const,
            schema: z.string(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "list.response.amount" as const,
            schema: z.number(),
          }),
        },
      }),
    }),
  },
});

type SalesRegisterPreset = NonNullable<
  ResourceViewConfig<SalesRegisterTranslationKey, typeof fields>["presets"]
>[number];

const presets: SalesRegisterPreset[] = [
  {
    id: "website",
    title: "list.widget.presetWebsite",
    request: { channel: SalesChannel.WEBSITE },
  },
  {
    id: "refunds",
    title: "list.widget.presetRefunds",
    request: { kind: SaleKind.REFUND },
  },
];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["sales", "sale", "list"],
  aliases: [SALES_REGISTER_ALIAS] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "receipt" as const,
  tags: ["tags.sales" as const, "tags.register" as const],
  allowedRoles: salesAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    job: "get-paid",
    recordOf: "sale",
    scope: "company",
    view: {
      controls: SalesRegisterControlsLazy,
      rows: "sales",
      identity: "id",
      title: "number",
      presentation: {
        heading: "customerName",
        reference: "number",
        priority: ["day", "kind", "total"],
      },
      columns: [
        "day",
        "number",
        "customerName",
        "channel",
        "provider",
        "kind",
        "total",
      ],
      filters: ["search", "channel", "kind", "from", "to"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "channel", filter: "channel" },
      calendar: { field: "day", basis: "date" },
      savable: ["channel", "kind"],
      presets,
      sums: [{ field: "total", currency: "currency", selectionOnly: true }],
      empty: { title: "list.widget.empty", hint: "list.widget.emptyHint" },
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "list.errors.validation.title",
      description: "list.errors.validation.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "list.errors.network.title",
      description: "list.errors.network.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "list.errors.unauthorized.title",
      description: "list.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "list.errors.forbidden.title",
      description: "list.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "list.errors.notFound.title",
      description: "list.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "list.errors.server.title",
      description: "list.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "list.errors.unknown.title",
      description: "list.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "list.errors.unsavedChanges.title",
      description: "list.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "list.errors.conflict.title",
      description: "list.errors.conflict.description",
    },
  },

  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: "123e4567-e89b-12d3-a456-426614174000",
        from: "2026-01-01",
        page: 1,
        pageSize: 50,
      },
    },
    responses: {
      default: {
        selectedCompanyId: "123e4567-e89b-12d3-a456-426614174000",
        total: 1,
        currentPage: 1,
        pageSizeApplied: 50,
        pageCount: 1,
        totals: [{ currency: "EUR", amount: 8 }],
        sales: [
          {
            id: "723e4567-e89b-12d3-a456-426614174000",
            source: "invoice",
            day: "2026-03-14",
            number: "INV-12",
            customerName: "Alex Example",
            channel: SalesChannel.WEBSITE,
            provider: "Stripe",
            kind: SaleKind.SALE,
            currency: "EUR",
            total: 8,
          },
        ],
      },
    },
  },
});

export type SalesRegisterRequestOutput = typeof GET.types.RequestOutput;
export type SalesRegisterResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
