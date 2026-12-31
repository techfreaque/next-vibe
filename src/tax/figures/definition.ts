/**
 * Tax of a company as figures. Dashboards pick from these.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { taxAllowedRoles } from "../allowed-roles";
import { scopedTranslation } from "../i18n";
import { TAX_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["tax", "figures"],
  aliases: [TAX_FIGURES_ALIAS] as const,
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  category: "tax",
  subCategory: "Tax Reports",
  icon: "bar-chart-2",
  tags: ["tags.tax", "tags.report"],
  allowedRoles: taxAllowedRoles,
  ui: { scope: "company" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "report.companyId.label",
        description: "report.companyId.description",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      ...senseSourceRequestFields(scopedTranslation, {
        range: "report.widget.period.label",
        figures: "figures.only",
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "report.currency.label",
        schema: z.enum(CurrenciesArr).optional(),
      }),
      vatDue: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.vatDue.label",
        description: "figures.vatDue.description",
      }),
      salesTax: senseFigureField(scopedTranslation, "scalar", {
        label: "report.widget.kpi.salesTax",
      }),
      taxableSales: senseFigureField(scopedTranslation, "scalar", {
        label: "report.widget.kpi.salesBase",
      }),
      purchaseTax: senseFigureField(scopedTranslation, "scalar", {
        label: "report.widget.kpi.purchaseTax",
      }),
      taxablePurchases: senseFigureField(scopedTranslation, "scalar", {
        label: "report.widget.kpi.purchaseBase",
      }),
      taxByRate: senseFigureField(scopedTranslation, "groups", {
        label: "report.title",
        description: "figures.byRate",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "report.errors.validation.title",
      description: "report.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "report.errors.unauthorized.title",
      description: "report.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "report.errors.forbidden.title",
      description: "report.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "report.errors.conflict.title",
      description: "report.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "report.errors.server.title",
      description: "report.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "report.errors.unknown.title",
      description: "report.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "report.errors.network.title",
      description: "report.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "report.errors.notFound.title",
      description: "report.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "report.errors.unsavedChanges.title",
      description: "report.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "report.success.title",
    description: "report.success.description",
  },

  examples: {
    requests: { default: { figures: ["vatDue"] } },
    responses: {
      default: {
        vatDue: {
          kind: "scalar",
          current: { value: 1250, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type TaxFiguresRequestOutput = typeof GET.types.RequestOutput;
export type TaxFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
