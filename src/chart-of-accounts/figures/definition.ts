/**
 * Every figure from the ledger of a company. Dashboards pick
 * from these; what they show and where lies with the dashboard.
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
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import {
  objectField,
  requestField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingAllowedRoles } from "../shared/allowed-roles";
import { ACCOUNTING_FIGURES_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "figures"],
  aliases: [ACCOUNTING_FIGURES_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "accounting",
  subCategory: "Accounting",
  icon: "bar-chart-2",
  tags: ["tags.accounting"],
  allowedRoles: accountingAllowedRoles,
  ui: { scope: "company" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.fields.companyId.label",
        description: "get.fields.companyId.description",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      ...senseSourceRequestFields(scopedTranslation, {
        range: "get.fields.range",
        figures: "get.fields.figures",
      }),
      cashBalance: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.cashBalance.label",
        description: "get.figures.cashBalance.description",
      }),
      profit: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.profit.label",
        description: "get.figures.profit.description",
      }),
      income: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.income.label",
        description: "get.figures.income.description",
      }),
      costs: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.costs.label",
        description: "get.figures.costs.description",
      }),
      resultByMonth: senseFigureField(scopedTranslation, "series", {
        label: "get.figures.resultByMonth.label",
        description: "get.figures.resultByMonth.description",
      }),
      books: senseFigureField(scopedTranslation, "status", {
        label: "get.figures.books.label",
        description: "get.figures.books.description",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },

  examples: {
    requests: { default: { figures: ["cashBalance"] } },
    responses: {
      default: {
        cashBalance: {
          kind: "scalar",
          current: { value: 1250, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type AccountingFiguresRequestOutput = typeof GET.types.RequestOutput;
export type AccountingFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
