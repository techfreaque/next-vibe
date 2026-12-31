/**
 * Client overview for accountants and firms: one row per company the user is
 * a member of, with open receivables, bills, documents and bank lines still
 * to book, tax filings due and the month-end close state. Each company is
 * read with the user's own role in it; companies they are not a member of
 * never appear.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";

import { scopedTranslation } from "./i18n";
import { CLIENT_OVERVIEW_ALIAS } from "./layout";

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.totals",
});

const ClientOverviewWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ClientOverviewWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["companies", "clients"],
  aliases: [CLIENT_OVERVIEW_ALIAS, "accounting-firm-dashboard"],
  allowedRoles: accountingAllowedRoles,
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "accounting",
  subCategory: "Ledger",
  icon: "briefcase" as const,
  tags: ["tags.clients" as const],
  ui: { kind: "report", job: "close-month", scope: "platform" },
  options: {
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 30_000 },
  },
  fields: customWidgetObject({
    render: ClientOverviewWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.search" as const,
        placeholder: "fields.searchPlaceholder" as const,
        includeInCacheKey: true,
        schema: z.string().trim().max(120).optional(),
      }),
      onlyOpen: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.onlyOpen" as const,
        description: "fields.onlyOpenHint" as const,
        includeInCacheKey: true,
        schema: z.boolean().default(false),
      }),
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "fields.totals",
        figures: "fields.totals",
      }),
      companies: senseFigureField(scopedTranslation, "scalar", {
        label: "totals.companies",
      }),
      taxFilingsDue: senseFigureField(scopedTranslation, "scalar", {
        label: "totals.taxFilingsDue",
      }),
      documentsToBook: senseFigureField(scopedTranslation, "scalar", {
        label: "totals.documentsToBook",
      }),
      periodsToClose: senseFigureField(scopedTranslation, "scalar", {
        label: "totals.periodsToClose",
      }),
      clients: senseFigureField(scopedTranslation, "records", {
        label: "fields.clients",
      }),
    },
  }),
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
    title: "get.success" as const,
    description: "get.description" as const,
  },
  examples: {
    requests: {
      default: { onlyOpen: false, figures: ["taxFilingsDue"] },
    },
    responses: {
      default: {
        taxFilingsDue: {
          kind: "scalar",
          current: { value: 1, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type ClientOverviewRequest = typeof GET.types.RequestOutput;
export type ClientOverviewResponse = typeof GET.types.ResponseOutput;

export default { GET };
