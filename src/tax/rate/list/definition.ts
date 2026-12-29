/**
 * Tax Rate List API Route Definition
 * GET endpoint to list all active tax rates for a company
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
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { taxAllowedRoles } from "@/tax/allowed-roles";

import { TaxType, TaxTypeDB, TaxTypeOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";
import rateDelete from "../[rateId]/delete/definition";
import rateUpdate from "../[rateId]/update/definition";
import { TAX_RATE_LIST_ALIAS } from "./constants";

const TaxRateListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaxRateListWidget })),
);

const TaxRateListControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaxRateListControls })),
);

const fields = customWidgetObject({
  usage: { request: "data", response: true },
  render: TaxRateListWidget,
  children: {
    // === REQUEST FIELDS ===
    rateId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      hidden: true,
      label: "rate.update.rateId.label",
      schema: z.uuid().optional(),
    }),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
      label: "rate.list.companyId.label" as const,
      description: "rate.list.companyId.description" as const,
      placeholder: "rate.list.companyId.placeholder" as const,
      includeInCacheKey: true,
      schema: z.string().uuid().optional(),
    }),
    country: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "rate.list.response.rate.country" as const,
      description: "rate.list.country.description" as const,
      placeholder: "rate.list.country.placeholder" as const,
      includeInCacheKey: true,
      schema: z.string().max(10).optional(),
    }),
    type: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "rate.list.response.rate.type" as const,
      description: "rate.list.type.description" as const,
      placeholder: "rate.list.type.placeholder" as const,
      options: TaxTypeOptions,
      includeInCacheKey: true,
      schema: z.enum(TaxTypeDB).optional(),
    }),
    validOn: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "rate.list.validOn.label" as const,
      description: "rate.list.validOn.description" as const,
      includeInCacheKey: true,
      schema: z.iso.date().optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "rate.list.page.label" as const,
      description: "rate.list.page.description" as const,
      schema: z.number().int().min(1).optional(),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "rate.list.pageSize.label" as const,
      description: "rate.list.pageSize.description" as const,
      schema: z.number().int().min(1).max(100).optional(),
    }),

    // === RESPONSE FIELDS ===
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "rate.list.response.total" as const,
      schema: z.number(),
    }),
    salesExemptionNotice: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      schema: z.string().nullable().optional(),
    }),
    rates: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.id" as const,
            schema: z.string().uuid(),
          }),
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.company" as const,
            schema: z.uuid(),
          }),
          companyName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.company" as const,
            schema: z.string(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.name" as const,
            schema: z.string(),
          }),
          code: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.code" as const,
            schema: z.string(),
          }),
          type: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "rate.list.response.rate.type" as const,
            options: TaxTypeOptions,
            schema: z.enum(TaxTypeDB),
          }),
          rate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.rate" as const,
            schema: z.number(),
          }),
          country: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.country" as const,
            schema: z.string().nullable(),
          }),
          region: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.region" as const,
            schema: z.string().nullable(),
          }),
          validFrom: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.validFrom" as const,
            schema: z.string().nullable(),
          }),
          validTo: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.validTo" as const,
            schema: z.string().nullable(),
          }),
          isDefault: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "rate.list.response.rate.isDefault" as const,
            schema: z.boolean(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "rate.list.response.rate.isActive" as const,
            schema: z.boolean(),
          }),
          isCompound: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "rate.list.response.rate.isCompound" as const,
            schema: z.boolean(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.createdAt" as const,
            schema: dateSchema,
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "rate.list.response.rate.updatedAt" as const,
            schema: dateSchema,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["tax", "rate", "list"],
  aliases: [TAX_RATE_LIST_ALIAS] as const,
  title: "rate.list.title" as const,
  titleShort: "rate.list.titleShort" as const,
  description: "rate.list.description" as const,
  category: "tax" as const,
  subCategory: "Tax Rates" as const,
  tags: ["tags.tax" as const, "tags.rate" as const, "tags.list" as const],
  allowedRoles: taxAllowedRoles,
  defaultWebPinned: taxAllowedRoles,
  icon: "list",

  options: { formOptions: { autoSubmit: true, debounceMs: 250 } },
  fields,
  ui: {
    kind: "collection",
    recordOf: "tax-rate",
    scope: "company",
    view: {
      rows: "rates",
      identity: "id",
      title: "name",
      columns: ["name", "rate", "country", "type", "isDefault"],
      presentation: { priority: ["rate", "isDefault", "country", "type"] },
      filters: ["country", "type", "validOn"],
      savable: ["type"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
      },
      company: { request: "companyId" },
      create: false,
      empty: {
        title: "rate.list.widget.empty",
        hint: "rate.list.widget.emptySetup",
      },
      controls: TaxRateListControlsLazy,
      actions: [
        {
          ...resourceViewRef(fields, "rates", rateUpdate.PATCH, {
            urlPathParams: { rateId: "id" },
          }),
          placement: "button",
        },
        resourceViewRef(fields, "rates", rateDelete.POST, {
          urlPathParams: { rateId: "id" },
        }),
      ],
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "rate.list.errors.validation.title" as const,
      description: "rate.list.errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "rate.list.errors.unauthorized.title" as const,
      description: "rate.list.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "rate.list.errors.forbidden.title" as const,
      description: "rate.list.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "rate.list.errors.notFound.title" as const,
      description: "rate.list.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "rate.list.errors.conflict.title" as const,
      description: "rate.list.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "rate.list.errors.server.title" as const,
      description: "rate.list.errors.server.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "rate.list.errors.network.title" as const,
      description: "rate.list.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "rate.list.errors.unknown.title" as const,
      description: "rate.list.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "rate.list.errors.unsavedChanges.title" as const,
      description: "rate.list.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "rate.list.success.title" as const,
    description: "rate.list.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: "550e8400-e29b-41d4-a716-446655440000",
        country: undefined,
        type: undefined,
        page: 1,
        pageSize: 20,
      },
    },
    responses: {
      default: {
        total: 1,
        rates: [
          {
            id: "550e8400-e29b-41d4-a716-446655440001",
            companyId: "550e8400-e29b-41d4-a716-446655440000",
            companyName: "Example company",
            name: "VAT 20%",
            code: "AT-VAT20",
            type: TaxType.VAT,
            rate: 0.2,
            country: "AT",
            region: null,
            validFrom: null,
            validTo: null,
            isDefault: true,
            isActive: true,
            isCompound: false,
            createdAt: "2024-01-01T00:00:00.000Z",
            updatedAt: "2024-01-01T00:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type TaxRateListRequestOutput = typeof GET.types.RequestOutput;
export type TaxRateListRequestInput = typeof GET.types.RequestInput;
export type TaxRateListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
